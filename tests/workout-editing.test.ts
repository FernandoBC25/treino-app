import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { replaceWorkout, moveExercise, removeExercise, workoutEditError } from '../src/features/routine/workoutEditing.ts';
import { appendWorkout, removeWorkout } from '../src/features/routine/editing.ts';
import { getScheduledWorkoutForDate, sequenceLabel } from '../src/features/routine/schedule.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { createSession } from '../src/features/workout/createSession.ts';

test('editar/reordenar/excluir preserva IDs, posição e dados dos demais exercícios', async () => {
  const original = structuredClone(mockSequencedRoutine);
  const repository = createSequencedRoutineRepository([original]);
  let draft = structuredClone(original.sequence[0]);
  draft.name = 'Upper livre'; draft.muscleGroups = ['back', 'chest'];
  const moved = moveExercise(draft, draft.exercises[0].id, 1);
  assert.deepEqual(moved.exercises[0], draft.exercises[1]);
  assert.equal(moveExercise(moved, moved.exercises[0].id, -1), moved);
  assert.equal(moveExercise(moved, 'missing', 1), moved);
  draft = removeExercise(moved, moved.exercises[1].id);
  draft.cardio = { activity: 'Cardio', targetMinutes: 22.5 };
  assert.equal(workoutEditError(draft), null);
  assert.deepEqual(await repository.getForUser(original.userId), original);
  await repository.save(replaceWorkout(original, draft));
  const saved = (await repository.getForUser(original.userId))!;
  assert.deepEqual(saved.sequence[0], draft);
  assert.deepEqual(saved.sequence.slice(1), original.sequence.slice(1));
  draft.exercises[0].name = 'Mutação externa';
  assert.notEqual((await repository.getForUser(original.userId))!.sequence[0].exercises[0].name, draft.exercises[0].name);
  assert.throws(() => replaceWorkout(original, { ...draft, id: 'missing' }));
});

test('novo treino vazio usa a mesma estrutura, valida nome/grupos/cardio e permite cardio desligado', async () => {
  const routine = appendWorkout(mockSequencedRoutine, 'new');
  const draft = routine.sequence.at(-1)!;
  assert.match(workoutEditError(draft)!, /grupo/);
  draft.name = ' '; assert.match(workoutEditError(draft)!, /nome/);
  draft.name = 'Meu treino'; draft.muscleGroups = ['other'];
  assert.equal(workoutEditError(draft), null);
  for (const targetMinutes of [0, -1, NaN, Infinity]) {
    draft.cardio = { activity: 'Cardio', targetMinutes };
    assert.match(workoutEditError(draft)!, /duração/);
  }
  draft.cardio = null;
  const repository = createSequencedRoutineRepository();
  await repository.save(replaceWorkout(routine, draft));
  assert.equal((await repository.getForUser(routine.userId))!.sequence.at(-1)!.exercises.length, 0);
});

test('exclusão normaliza letras, permite salvar configuração vazia e não resolve treino executável', async () => {
  let routine = removeWorkout(mockSequencedRoutine, mockSequencedRoutine.sequence[1].id);
  assert.deepEqual(routine.sequence.map((_, index) => sequenceLabel(index)), ['A', 'B', 'C']);
  assert.equal(routine.sequence[1].id, mockSequencedRoutine.sequence[2].id);
  for (const workout of [...routine.sequence]) routine = removeWorkout(routine, workout.id);
  const repository = createSequencedRoutineRepository(); await repository.save(routine);
  assert.equal(getScheduledWorkoutForDate(await repository.getForUser(routine.userId), routine.startDate).kind, 'incompleteRoutine');
});

test('salvar template editado no repository deixa snapshot de sessão anterior intacto', async () => {
  const routine = structuredClone(mockSequencedRoutine); const workout = routine.sequence[0];
  const session = createSession<'custom'>({ id: 'old', userId: routine.userId, routineId: routine.id,
    day: { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: workout.id },
    workout, scheduledDate: routine.startDate, today: routine.startDate, startedAt: '2026-10-05T12:00:00Z' });
  const before = structuredClone(session);
  workout.name = 'Novo nome'; workout.exercises[0].sets = 4; workout.exercises[0].repetitionTarget = { kind: 'fixed', repetitions: 8 };
  workout.cardio = null;
  const repository = createSequencedRoutineRepository([mockSequencedRoutine]);
  await repository.save(replaceWorkout(routine, workout));
  assert.deepEqual(session, before);
});
