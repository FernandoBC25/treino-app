import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { appendWorkout, createRoutineDraft, moveWorkout, removeWorkout, toggleRoutineDay } from '../src/features/routine/editing.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { validateSequencedRoutine } from '../src/features/routine/validation.ts';
import { createSession } from '../src/features/workout/createSession.ts';

test('adicionar treino vazio ao fim não modifica os anteriores', () => {
  const initial = structuredClone(mockSequencedRoutine);
  const next = appendWorkout(initial, 'new');
  assert.equal(next.sequence.at(-1)?.id, 'new');
  assert.equal(next.sequence.at(-1)?.name, 'Novo treino E');
  assert.deepEqual(next.sequence.at(-1)?.exercises, []);
  assert.equal(next.sequence.at(-1)?.cardio, null);
  assert.equal(initial.sequence.length, 4);
  assert.deepEqual(next.sequence.slice(0, 4), initial.sequence);
  validateSequencedRoutine(next);
  assert.throws(() => createSession<'custom'>({ id: 's', userId: initial.userId, routineId: initial.id,
    day: { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: 'new' },
    workout: next.sequence.at(-1)!, scheduledDate: initial.startDate, today: initial.startDate,
    startedAt: '2026-10-05T12:00:00Z' }));
});

test('ordenar preserva IDs, conteúdo e limites; excluir pode produzir estado vazio', () => {
  const initial = structuredClone(mockSequencedRoutine);
  const first = initial.sequence[0].id;
  const moved = moveWorkout(initial, first, 1);
  assert.equal(moved.sequence[1].id, first);
  assert.deepEqual(moved.sequence[1], initial.sequence[0]);
  assert.equal(moveWorkout(initial, first, -1), initial);
  assert.equal(moveWorkout(initial, 'missing', 1), initial);
  const empty = initial.sequence.reduce((current, workout) => removeWorkout(current, workout.id), initial);
  assert.equal(empty.sequence.length, 0);
  validateSequencedRoutine(empty);
});

test('alternar dia conserva calendário e startDate sem relacionar treino ao dia', () => {
  const next = toggleRoutineDay(mockSequencedRoutine, 3);
  assert.equal(next.days.find((day) => day.weekday === 3)?.kind, 'workout');
  assert.equal(next.startDate, mockSequencedRoutine.startDate);
  assert.deepEqual(next.sequence, mockSequencedRoutine.sequence);
  assert.deepEqual(toggleRoutineDay(next, 3), mockSequencedRoutine);
});

test('sem rotina: criar primeiro treino, salvar e reler ordem/dias; último treino pode ser excluído e salvo', async () => {
  const repository = createSequencedRoutineRepository();
  assert.equal(await repository.getForUser('new-user'), null);
  let draft = createRoutineDraft('new-user', '2026-10-05', 'new-routine');
  await repository.save(draft);
  draft = appendWorkout(draft, 'one');
  draft = appendWorkout(draft, 'two');
  draft = toggleRoutineDay(draft, 1);
  draft = moveWorkout(draft, 'two', -1);
  await repository.save(draft);
  assert.deepEqual(await repository.getForUser('new-user'), draft);
  await repository.save({ ...draft, sequence: [] });
  assert.deepEqual((await repository.getForUser('new-user'))?.sequence, []);
});

