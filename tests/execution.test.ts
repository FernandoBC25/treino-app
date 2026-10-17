import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../src/features/workout/createSession.ts';
import { collectExerciseSets, getSetDraft, nextExerciseStep, selectLastExerciseHistory } from '../src/features/workout/execution.ts';
import { initialWorkoutState, workoutReducer } from '../src/features/workout/state/workoutReducer.ts';
import { selectProgress } from '../src/features/workout/state/selectors.ts';
import type { WorkoutTemplate } from '../src/features/routine/types.ts';

const workout: WorkoutTemplate = {
  id: 'workout', name: 'Configurável', muscleGroups: [], cardio: { activity: 'Esteira', targetMinutes: 30 },
  exercises: [
    { id: 'first', exerciseId: 'bench', sets: 2, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
    { id: 'second', exerciseId: 'other', sets: 1, repetitionTarget: { kind: 'fixed', repetitions: 10 } },
  ],
};
const session = createSession({ id: 'current', userId: 'user', routineId: 'routine',
  day: { id: 'monday', weekday: 1, kind: 'workout', workoutTemplateId: workout.id }, workout,
  scheduledDate: '2026-09-28', today: '2026-09-28', startedAt: '2026-09-28T12:00:00Z' });
const timestamp = '2026-09-28T12:10:00Z';
const initial = { ...initialWorkoutState, currentSessionId: session.id, sessions: [session] };

test('draft parcial e vírgula decimal sobrevivem à navegação e registro não conclui automaticamente', () => {
  let state = workoutReducer(initial, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'loadKg', value: '42,5', recordedAt: timestamp });
  assert.equal(getSetDraft(state.sessions[0], 'first', 1).loadKg, '42,5');
  assert.throws(() => collectExerciseSets(state.sessions[0], 'first', timestamp));
  state = workoutReducer(state, { type: 'select-exercise', prescriptionId: 'second' });
  state = workoutReducer(state, { type: 'select-exercise', prescriptionId: 'first' });
  assert.equal(getSetDraft(state.sessions[0], 'first', 1).loadKg, '42,5');
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'repetitions', value: '5', recordedAt: timestamp });
  assert.equal(state.sessions[0].exercises[0].sets[0].loadKg, 42.5);
  assert.equal(state.sessions[0].exercises[0].status, 'in_progress');
  assert.equal(selectProgress(state.sessions[0]).percentage, 0);
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'first', completedAt: timestamp });
  assert.equal(state.sessions[0].exercises[0].status, 'completed');
  assert.equal(state.sessions[0].currentExerciseId, 'second');
  assert.equal(selectProgress(state.sessions[0]).percentage, 33);
  assert.equal(state.sessions[0].exercises[0].sets.length, 1); // série 2 não realizada
});

test('campos vazios permitem concluir; dados inválidos e parcialmente preenchidos não', () => {
  assert.deepEqual(collectExerciseSets(session, 'first', timestamp), []);
  let state = workoutReducer(initial, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'loadKg', value: '-10', recordedAt: timestamp });
  assert.equal(workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'first', completedAt: timestamp }), state);
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'loadKg', value: '', recordedAt: timestamp });
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'first', completedAt: timestamp });
  assert.equal(state.sessions[0].exercises[0].status, 'completed');
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'loadKg', value: '0', recordedAt: timestamp });
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: 'first', setNumber: 1, field: 'repetitions', value: '25', recordedAt: timestamp });
  assert.equal(state.sessions[0].exercises[0].status, 'in_progress');
  assert.equal(selectProgress(state.sessions[0]).percentage, 0);
  assert.equal(collectExerciseSets(state.sessions[0], 'first', timestamp)[0].repetitions, 25);
});

test('progresso conta exercícios e cardio, e o último respeita a prescrição', () => {
  let state = workoutReducer(initial, { type: 'complete-exercise', prescriptionId: 'first', completedAt: timestamp });
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'second', completedAt: timestamp });
  assert.equal(selectProgress(state.sessions[0]).percentage, 67);
  assert.equal(state.sessions[0].currentExerciseId, null);
  assert.equal(nextExerciseStep(state.sessions[0], 'second').kind, 'cardio');
  assert.equal(nextExerciseStep({ ...state.sessions[0], prescription: { ...workout, cardio: null } }, 'second').kind, 'review');
  state = workoutReducer(state, { type: 'record-cardio', cardio: { status: 'skipped' } });
  assert.equal(selectProgress(state.sessions[0]).percentage, 100);
});

test('histórico usa ID do catálogo, ignora sessão atual, usuários diferentes e datas posteriores', () => {
  const previous = structuredClone(session);
  previous.id = 'previous'; previous.startedAt = '2026-09-21T12:00:00Z'; previous.scheduledDate = '2026-09-21';
  previous.prescription.exercises[0].id = 'different-prescription';
  previous.exercises[0].prescriptionId = 'different-prescription';
  previous.exercises[0].sets = [{ setNumber: 1, loadKg: 40, repetitions: 10, completedAt: previous.startedAt }];
  const later = { ...previous, id: 'later', startedAt: '2026-09-30T12:00:00Z' };
  const otherUser = { ...previous, id: 'other-user', userId: 'someone-else' };
  const result = selectLastExerciseHistory([session, later, otherUser, previous], session, 'bench');
  assert.equal(result?.date, '2026-09-21');
  assert.equal(result?.sets[0].loadKg, 40);
  assert.equal(selectLastExerciseHistory([previous], session, 'unseen'), null);
});
