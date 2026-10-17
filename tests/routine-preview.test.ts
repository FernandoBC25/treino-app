import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { getRoutinePreview } from '../src/features/routine/schedulePreview.ts';
import { getScheduledWorkoutForDate } from '../src/features/routine/schedule.ts';
import { appendWorkout, createRoutineDraft, moveWorkout, removeWorkout, toggleRoutineDay } from '../src/features/routine/editing.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { todayInTimeZone, addDays } from '../src/utils/date.ts';
import { createSession } from '../src/features/workout/createSession.ts';

const routine = mockSequencedRoutine;

test('prévia real reproduz duas semanas oficiais, não reinicia segunda e não depende de conclusão', () => {
  const entries = getRoutinePreview(routine, '2026-10-05', 14);
  assert.deepEqual(entries.map((entry) => entry.kind === 'workout' ? entry.sequenceLabel : entry.kind),
    ['A', 'B', 'restDay', 'C', 'D', 'restDay', 'A', 'B', 'C', 'restDay', 'D', 'A', 'restDay', 'B']);
  for (const entry of entries) assert.deepEqual(entry, getScheduledWorkoutForDate(routine, entry.date));
  assert.equal(entries[1].kind, 'workout'); // Nenhuma sessão concluída existe como entrada do resolver.
});

test('toggle salva dias sem vincular templates, mantém startDate e reprograma descanso', async () => {
  const repository = createSequencedRoutineRepository([routine]);
  let edited = toggleRoutineDay(routine, 3); edited = toggleRoutineDay(edited, 0);
  await repository.save(edited);
  const loaded = (await repository.getForUser(routine.userId))!;
  assert.equal(loaded.startDate, routine.startDate); assert.deepEqual(loaded.sequence, routine.sequence);
  assert.equal(getScheduledWorkoutForDate(loaded, '2026-10-07').kind, 'workout');
  assert.equal(getScheduledWorkoutForDate(loaded, '2026-10-11').kind, 'restDay');
  for (const day of loaded.days) assert.equal('workoutTemplateId' in day, false);
});

test('reordenar/adicionar/remover muda resolução pelos IDs atuais e tamanho da sequência', () => {
  const moved = moveWorkout(routine, routine.sequence[2].id, -1);
  const next = getScheduledWorkoutForDate(moved, '2026-10-06');
  assert.equal(next.kind, 'workout');
  if (next.kind === 'workout') { assert.equal(next.workout.id, routine.sequence[2].id); assert.equal(next.sequenceLabel, 'B'); }
  for (const length of [2, 3, 5]) {
    let variant = structuredClone(routine);
    while (variant.sequence.length > length) variant = removeWorkout(variant, variant.sequence.at(-1)!.id);
    while (variant.sequence.length < length) variant = appendWorkout(variant, 'new-' + variant.sequence.length);
    const entry = getScheduledWorkoutForDate(variant, '2026-10-12');
    assert.equal(entry.kind, 'workout');
    if (entry.kind === 'workout') assert.equal(entry.workout.id, variant.sequence[5 % length].id);
  }
});

test('sem rotina, antes do início, vazio e sem dias ativos são estados explícitos e seguros', async () => {
  assert.equal(getRoutinePreview(null, '2026-10-05')[0].kind, 'noRoutine');
  assert.equal(getRoutinePreview(routine, '2026-10-04')[0].kind, 'notStarted');
  const noDays = { ...routine, days: routine.days.map((day) => ({ ...day, kind: 'rest' as const })) };
  assert.ok(getRoutinePreview(noDays, '2026-10-05').every((entry) => entry.kind === 'incompleteRoutine'));
  const repository = createSequencedRoutineRepository(); await repository.save(noDays);
  assert.deepEqual((await repository.getForUser(routine.userId))!.days, noDays.days);
  assert.equal(getRoutinePreview({ ...routine, sequence: [] }, '2026-10-05')[0].kind, 'incompleteRoutine');
  assert.throws(() => getRoutinePreview(routine, '2026-10-05', 0));
});

test('data local de criação e prévia atravessam mês/ano sem conversão indevida por fuso/DST', () => {
  assert.equal(todayInTimeZone('America/Sao_Paulo', new Date('2026-10-06T02:30:00Z')), '2026-10-05');
  assert.equal(todayInTimeZone('America/Sao_Paulo', new Date('2026-10-06T03:30:00Z')), '2026-10-06');
  const date = todayInTimeZone('America/Sao_Paulo', new Date('2026-10-06T02:30:00Z'));
  const draft = createRoutineDraft('new', date, 'new'); assert.equal(draft.startDate, date);
  const allDays = { ...routine, startDate: '2026-12-30', days: routine.days.map((day) => ({ ...day, kind: 'workout' as const })) };
  const entries = getRoutinePreview(allDays, '2026-12-30', 5);
  assert.deepEqual(entries.map((entry) => entry.date), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.deepEqual(entries.map((entry) => entry.kind === 'workout' ? entry.sequenceLabel : ''), ['A', 'B', 'C', 'D', 'A']);
  const month = getRoutinePreview({ ...allDays, startDate: '2026-10-30' }, '2026-10-30', 4);
  assert.equal(month[2].date, '2026-11-01');
  assert.equal(addDays('2026-03-07', 2), '2026-03-09');
});

test('alterar dias e salvar não reescreve snapshots de sessões já iniciadas', async () => {
  const session = createSession<'custom'>({ id: 'old', userId: routine.userId, routineId: routine.id,
    day: { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: routine.sequence[0].id },
    workout: routine.sequence[0], scheduledDate: routine.startDate, today: routine.startDate, startedAt: '2026-10-05T12:00:00Z' });
  const before = structuredClone(session); const repository = createSequencedRoutineRepository([routine]);
  await repository.save(toggleRoutineDay(routine, 1));
  assert.equal(getScheduledWorkoutForDate((await repository.getForUser(routine.userId))!, '2026-10-05').kind, 'restDay');
  assert.deepEqual(session, before);
});
