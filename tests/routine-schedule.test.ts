import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { getScheduledWorkoutForDate, sequenceLabel } from '../src/features/routine/schedule.ts';
import { validateSequencedRoutine } from '../src/features/routine/validation.ts';
import { getMuscleGroupAsset } from '../src/features/routine/muscleGroupAssets.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { createSession } from '../src/features/workout/createSession.ts';
import { addDays, weekdayOf } from '../src/utils/date.ts';
import type { SequencedRoutine, Weekday } from '../src/features/routine/types.ts';

const routine = mockSequencedRoutine;
function index(date: string, value: SequencedRoutine = routine) {
  const result = getScheduledWorkoutForDate(value, date);
  assert.equal(result.kind, 'workout');
  if (result.kind !== 'workout') throw new Error('Esperado treino.');
  return result.sequenceIndex;
}

test('início, segundo dia ativo, descanso e dia depois do descanso', () => {
  assert.equal(index('2026-10-05'), 0);
  assert.equal(index('2026-10-06'), 1);
  assert.equal(getScheduledWorkoutForDate(routine, '2026-10-07').kind, 'restDay');
  assert.equal(index('2026-10-08'), 2);
  assert.equal(index('2026-10-09'), 3);
  assert.equal(getScheduledWorkoutForDate(routine, '2026-10-10').kind, 'restDay');
});

test('ciclo retorna ao primeiro, atravessa semana e treino perdido não pausa sequência', () => {
  assert.equal(index('2026-10-11'), 0);
  assert.equal(index('2026-10-12'), 1);
  assert.equal(index('2026-10-13'), 2);
  // Resolução independe de WorkoutSession e não precisa de conclusão na segunda.
  assert.equal(index('2026-10-06'), 1);
  assert.equal(index('2026-11-02'), 0); // quatro semanas: 20 dias ativos
});

test('resultados diferenciam inexistente, ainda não iniciada, descanso e treino', () => {
  assert.deepEqual(getScheduledWorkoutForDate(null, '2026-10-05'), { kind: 'noRoutine', date: '2026-10-05' });
  assert.equal(getScheduledWorkoutForDate(routine, '2026-10-04').kind, 'notStarted'); // domingo ativo antes do início
  const restStart = { ...routine, startDate: '2026-10-07' };
  assert.equal(getScheduledWorkoutForDate(restStart, '2026-10-07').kind, 'restDay');
  assert.equal(index('2026-10-08', restStart), 0);
  assert.throws(() => getScheduledWorkoutForDate(routine, '2026-02-30'));
});

test('sequências de 2, 3, 5 e 27 treinos, sem limite A/B/C/D', () => {
  for (const length of [2, 3, 5, 27]) {
    const variant = { ...routine, sequence: Array.from({ length }, (_, n) => ({ ...routine.sequence[0], id: 'workout-' + n })) };
    assert.equal(index('2026-10-12', variant), 5 % length);
  }
  assert.equal(sequenceLabel(0), 'A');
  assert.equal(sequenceLabel(25), 'Z');
  assert.equal(sequenceLabel(26), 'AA');
  assert.equal(sequenceLabel(52), 'BA');
  assert.throws(() => sequenceLabel(-1));
});

test('sem dias ativos produz configuração incompleta; só um dia ativo avança semanalmente', () => {
  const noDays = { ...routine, days: routine.days.map((day) => ({ ...day, kind: 'rest' as const })) };
  assert.equal(getScheduledWorkoutForDate(noDays, '2026-10-05').kind, 'incompleteRoutine');
  assert.equal(getScheduledWorkoutForDate(noDays, '2027-10-05').kind, 'incompleteRoutine');
  const oneDay = { ...routine, days: routine.days.map((day) => ({ ...day, kind: day.weekday === 1 ? 'workout' as const : 'rest' as const })) };
  assert.equal(index('2026-10-05', oneDay), 0);
  assert.equal(index('2026-10-12', oneDay), 1);
  assert.equal(index('2026-11-02', oneDay), 0);
});

test('matemática UTC atravessa meses, ano bissexto e períodos de horário de verão', () => {
  const allDays = { ...routine, startDate: '2024-02-28', days: routine.days.map((day) => ({ ...day, kind: 'workout' as const })) };
  assert.equal(index('2024-02-29', allDays), 1);
  assert.equal(index('2024-03-01', allDays), 2);
  assert.equal(index('2025-01-01', allDays), 308 % 4);
  // Compara cálculo por semanas com contagem simples em muitos calendários, incluindo viradas.
  for (const activeDays of [[0], [1, 2, 4, 5, 0], [0, 1, 2, 3, 4, 5, 6]]) {
    const variant = { ...routine, startDate: '2026-03-06', days: routine.days.map((day) => ({ ...day,
      kind: activeDays.includes(day.weekday) ? 'workout' as const : 'rest' as const })) };
    let count = 0;
    for (let offset = 0; offset < 400; offset++) {
      const date = addDays(variant.startDate, offset);
      const result = getScheduledWorkoutForDate(variant, date);
      if (activeDays.includes(weekdayOf(date))) {
        assert.equal(result.kind, 'workout');
        if (result.kind === 'workout') assert.equal(result.sequenceIndex, count++ % variant.sequence.length);
      } else assert.equal(result.kind, 'restDay');
    }
  }
});

test('repository copia dados, persiste ordem e valida modelo independente das telas', async () => {
  const input = structuredClone(routine);
  const repository = createSequencedRoutineRepository([input]);
  input.sequence.reverse();
  assert.equal((await repository.getForUser(input.userId))?.sequence[0].id, routine.sequence[0].id);
  const stored = await repository.getForUser(input.userId);
  assert.ok(stored);
  stored.sequence.reverse();
  stored.sequence[0].exercises.reverse();
  await repository.save(stored);
  const restored = await repository.getForUser(input.userId);
  assert.deepEqual(restored, stored);
  restored!.name = 'Mutação externa';
  assert.notEqual((await repository.getForUser(input.userId))?.name, 'Mutação externa');
  assert.equal(await repository.getForUser('outro'), null);
  await repository.save({ ...stored, sequence: [] });
  assert.equal(getScheduledWorkoutForDate(await repository.getForUser(input.userId), '2026-10-05').kind, 'incompleteRoutine');
});

test('exercícios livres e grupos estáveis; carga não pertence à nova prescrição', () => {
  validateSequencedRoutine(routine);
  assert.equal(routine.sequence[0].exercises[0].name, 'Supino máquina');
  for (const group of ['chest', 'triceps', 'back', 'biceps', 'legs', 'shoulders', 'other'] as const) {
    assert.ok(getMuscleGroupAsset(group).src);
    assert.deepEqual(getMuscleGroupAsset(group), getMuscleGroupAsset(group));
  }
  assert.ok(getMuscleGroupAsset('other').alt);
  const invalid = structuredClone(routine);
  Object.assign(invalid.sequence[0].exercises[0], { suggestedLoadKg: 20 });
  assert.throws(() => validateSequencedRoutine(invalid));
  const duplicate = { ...routine, days: routine.days.map((day) => ({ ...day, weekday: 1 as Weekday })) };
  assert.throws(() => validateSequencedRoutine(duplicate));
});

test('sessão personalizada continua snapshot da prescrição original', () => {
  const workout = structuredClone(routine.sequence[0]);
  // Compatibilidade do criador existente; ainda não integra o resolvedor às telas.
  const session = createSession<'custom'>({ id: 'custom-session', userId: routine.userId, routineId: routine.id,
    day: { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: workout.id },
    workout, scheduledDate: routine.startDate, today: routine.startDate, startedAt: '2026-10-05T12:00:00Z' });
  workout.exercises[0].sets = 4;
  workout.exercises[0].repetitionTarget = { kind: 'fixed', repetitions: 8 };
  workout.exercises[0].name = 'Nome editado';
  assert.equal(session.prescription.exercises[0].sets, 3);
  assert.deepEqual(session.prescription.exercises[0].repetitionTarget, { kind: 'fixed', repetitions: 10 });
  assert.equal(session.prescription.exercises[0].name, 'Supino máquina');
  assert.equal(session.exercises[0].sets.length, 0);
});

test('estratégia de resolução pode ser substituída pelo ponto de entrada único', () => {
  const result = getScheduledWorkoutForDate(routine, routine.startDate, (value, date) => ({
    kind: 'restDay', date, routineId: value.id, routineDayId: 'mon',
  }));
  assert.equal(result.kind, 'restDay');
});

