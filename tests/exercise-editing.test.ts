import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { exerciseFormValues, exerciseFormError, exerciseFromForm, insertExercise, updateExercise } from '../src/features/routine/exerciseEditing.ts';
import { replaceWorkout } from '../src/features/routine/workoutEditing.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { createSession } from '../src/features/workout/createSession.ts';

test('grupo/nome obrigatórios, séries/repetições inteiras limitadas e faixa ordenada', () => {
  const values = exerciseFormValues();
  assert.match(exerciseFormError(values)!, /grupo/);
  values.muscleGroup = 'chest'; values.name = '   ';
  assert.match(exerciseFormError(values)!, /nome/);
  values.name = 'Supino reto';
  for (const sets of ['', '0', '-1', '21', '3.5', 'Infinity']) {
    assert.match(exerciseFormError({ ...values, sets })!, /séries/);
  }
  for (const value of ['', '0', '-1', '101', '2.5', 'NaN']) {
    assert.match(exerciseFormError({ ...values, minReps: value })!, /repetições/);
    assert.match(exerciseFormError({ ...values, maxReps: value })!, /repetições/);
  }
  assert.match(exerciseFormError({ ...values, minReps: '12', maxReps: '8' })!, /máxima/);
  assert.equal(exerciseFormError({ ...values, sets: '20', minReps: '1', maxReps: '100' }), null);
  assert.throws(() => exerciseFromForm({ ...values, name: '' }, 'id'));
});

test('nome livre/observação preservados e aparados; faixa/fixa armazenadas numericamente', () => {
  const values = { ...exerciseFormValues(), muscleGroup: 'chest' as const, name: '  Máquina de peito do fundo  ', sets: '4', notes: '  Banco 3. Descanso 90 segundos.  ' };
  const exercise = exerciseFromForm(values, 'new');
  assert.equal(exercise.name, 'Máquina de peito do fundo'); assert.equal(exercise.sets, 4);
  assert.equal(exercise.notes, 'Banco 3. Descanso 90 segundos.');
  assert.deepEqual(exercise.repetitionTarget, { kind: 'range', min: 8, max: 12 });
  const fixed = exerciseFromForm({ ...values, minReps: '10', maxReps: '10', notes: ' ' }, 'fixed');
  assert.deepEqual(fixed.repetitionTarget, { kind: 'fixed', repetitions: 10 });
  assert.equal('notes' in fixed, false);
  assert.deepEqual(exerciseFormValues(fixed), { muscleGroup: 'chest', name: values.name.trim(), sets: '4', minReps: '10', maxReps: '10', notes: '' });
  assert.equal('suggestedLoadKg' in exercise, false);
});

test('adicionar ao final não muda treino original; grupo externo ao treino e Outro são permitidos', () => {
  const workout = structuredClone(mockSequencedRoutine.sequence[0]);
  const original = structuredClone(workout);
  const shoulder = exerciseFromForm({ ...exerciseFormValues(), muscleGroup: 'shoulders', name: 'Elevação lateral' }, 'shoulder');
  const other = exerciseFromForm({ ...exerciseFormValues(), muscleGroup: 'other', name: 'Mobilidade livre' }, 'other');
  const draft = insertExercise(insertExercise(workout, shoulder), other);
  assert.deepEqual(workout, original);
  assert.deepEqual(draft.exercises.slice(0, original.exercises.length), original.exercises);
  assert.deepEqual(draft.exercises.slice(-2).map((item) => item.id), ['shoulder', 'other']);
  assert.deepEqual(draft.muscleGroups, original.muscleGroups);
  assert.throws(() => insertExercise(draft, other));
});

test('editar preserva ID/posição/demais exercícios, converte fixa para faixa e permite remover observação', () => {
  const workout = structuredClone(mockSequencedRoutine.sequence[0]); const first = workout.exercises[0];
  const edit = exerciseFromForm({ ...exerciseFormValues(first), sets: '4', minReps: '8', maxReps: '12', notes: '' }, first.id);
  const next = updateExercise(workout, edit);
  assert.equal(next.exercises[0].id, first.id); assert.equal(next.exercises[0].sets, 4);
  assert.deepEqual(next.exercises[0].repetitionTarget, { kind: 'range', min: 8, max: 12 });
  assert.equal(next.exercises[0].notes, undefined); assert.equal(workout.exercises[0].sets, 3);
  assert.deepEqual(next.exercises[1], workout.exercises[1]);
  assert.throws(() => updateExercise(workout, { ...edit, id: 'missing' }));
});

test('draft só chega ao repository ao salvar treino; sessão antiga mantém snapshot', async () => {
  const routine = structuredClone(mockSequencedRoutine); const workout = routine.sequence[0];
  const repository = createSequencedRoutineRepository([routine]);
  const session = createSession<'custom'>({ id: 'old', userId: routine.userId, routineId: routine.id,
    day: { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: workout.id },
    workout, scheduledDate: routine.startDate, today: routine.startDate, startedAt: '2026-10-05T12:00:00Z' });
  const before = structuredClone(session);
  const values = { ...exerciseFormValues(workout.exercises[0]), sets: '4', minReps: '8', maxReps: '12' };
  let draft = updateExercise(workout, exerciseFromForm(values, workout.exercises[0].id));
  draft = insertExercise(draft, exerciseFromForm({ ...values, muscleGroup: 'other', name: 'Meu exercício' }, 'new'));
  assert.deepEqual(await repository.getForUser(routine.userId), routine);
  await repository.save(replaceWorkout(routine, draft));
  assert.deepEqual((await repository.getForUser(routine.userId))!.sequence[0], draft);
  assert.deepEqual(session, before);
});
