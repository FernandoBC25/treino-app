import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../src/features/workout/createSession.ts';
import { collectCardioResult, getCardioDraft } from '../src/features/workout/cardio.ts';
import { workoutReducer } from '../src/features/workout/state/workoutReducer.ts';
import { selectProgress, selectCanFinish } from '../src/features/workout/state/selectors.ts';
import { nextExerciseStep } from '../src/features/workout/execution.ts';
import { postExercisesStep } from '../src/features/workout/flow.ts';
import type { WorkoutTemplate } from '../src/features/routine/types.ts';

const workout: WorkoutTemplate = { id: 'any', name: 'Livre', muscleGroups: [],
  exercises: [{ id: 'one', exerciseId: 'catalog', sets: 1, repetitionTarget: { kind: 'fixed', repetitions: 10 } }],
  cardio: { activity: 'Bicicleta', targetMinutes: 30, targetSpeedKmh: 15, image: { src: '/bike.png', alt: 'Bicicleta' } } };
const session = createSession({ id: 's', userId: 'u', routineId: 'r',
  day: { id: 'm', weekday: 1, kind: 'workout', workoutTemplateId: 'any' },
  workout, today: '2026-09-28', scheduledDate: '2026-09-28', startedAt: '2026-09-28T12:00:00Z' });
const initial = { currentSessionId: 's', sessions: [session] };
const timestamp = '2026-09-28T12:20:00Z';
const done = workoutReducer(initial, { type: 'complete-exercise', prescriptionId: 'one', completedAt: timestamp });

test('meta e imagem vêm do snapshot; duração real pode diferir e opcionais ficam ausentes', () => {
  let state = workoutReducer(done, { type: 'update-cardio-draft', field: 'minutes', value: '20' });
  const result = collectCardioResult(state.sessions[0], timestamp);
  assert.deepEqual(result, { status: 'completed', activity: 'Bicicleta', minutes: 20, completedAt: timestamp });
  state = workoutReducer(state, { type: 'record-cardio', cardio: result });
  assert.equal(state.sessions[0].prescription.cardio?.targetMinutes, 30);
  assert.equal(state.sessions[0].prescription.cardio?.image?.src, '/bike.png');
  assert.equal(selectProgress(state.sessions[0]).percentage, 100);
  assert.equal(state.sessions[0].status, 'in_progress');
  assert.equal(selectCanFinish(state.sessions[0]), false);
  assert.equal(postExercisesStep(state.sessions[0]), 'review');
});

test('draft sobrevive à navegação e aceita ponto/vírgula; editar reabre a etapa', () => {
  let state = workoutReducer(done, { type: 'update-cardio-draft', field: 'minutes', value: '20,5' });
  state = workoutReducer(state, { type: 'update-cardio-draft', field: 'speedKmh', value: '5.0' });
  state = workoutReducer(state, { type: 'update-cardio-draft', field: 'inclinePercent', value: '0' });
  state = workoutReducer(state, { type: 'select-exercise', prescriptionId: 'one' });
  assert.equal(getCardioDraft(state.sessions[0]).minutes, '20,5');
  const result = collectCardioResult(state.sessions[0], timestamp);
  assert.equal(result.status, 'completed');
  if (result.status === 'completed') { assert.equal(result.minutes, 20.5); assert.equal(result.speedKmh, 5); assert.equal(result.inclinePercent, 0); }
  state = workoutReducer(state, { type: 'record-cardio', cardio: result });
  state = workoutReducer(state, { type: 'update-cardio-draft', field: 'minutes', value: '25' });
  assert.equal(state.sessions[0].cardio.status, 'pending');
  assert.equal(selectProgress(state.sessions[0]).percentage, 50);
});

test('pular é status próprio sem resultado numérico e preserva apenas o rascunho', () => {
  let state = workoutReducer(done, { type: 'update-cardio-draft', field: 'minutes', value: '20' });
  state = workoutReducer(state, { type: 'record-cardio', cardio: { status: 'skipped' } });
  assert.deepEqual(state.sessions[0].cardio, { status: 'skipped' });
  assert.equal(getCardioDraft(state.sessions[0]).minutes, '20');
  assert.equal(selectProgress(state.sessions[0]).percentage, 100);
  assert.equal(state.sessions[0].status, 'in_progress');
  assert.equal(postExercisesStep(state.sessions[0]), 'review');
});

test('tempo obrigatório positivo; opcionais inválidos não são descartados silenciosamente', () => {
  for (const minutes of ['', '0', '-1', '20,', 'abc', 'Infinity']) {
    assert.throws(() => collectCardioResult({ ...session, cardioDraft: { minutes, speedKmh: '', inclinePercent: '' } }, timestamp));
  }
  for (const field of ['speedKmh', 'inclinePercent'] as const) {
    assert.throws(() => collectCardioResult({ ...session, cardioDraft: { minutes: '20', speedKmh: '', inclinePercent: '', [field]: '-5' } }, timestamp));
  }
  assert.equal(workoutReducer(done, { type: 'record-cardio', cardio: { status: 'completed', activity: 'Bicicleta', minutes: 20, speedKmh: NaN, completedAt: timestamp } }), done);
});

test('sem cardio segue direto à avaliação e ignora registros/drafts de cardio', () => {
  const without = { ...session, prescription: { ...workout, cardio: null }, cardio: { status: 'not_applicable' as const } };
  const state = { currentSessionId: 's', sessions: [without] };
  assert.equal(nextExerciseStep(without, 'one').kind, 'review');
  assert.equal(postExercisesStep(without), 'review');
  assert.equal(workoutReducer(state, { type: 'update-cardio-draft', field: 'minutes', value: '30' }), state);
  assert.equal(workoutReducer(state, { type: 'record-cardio', cardio: { status: 'skipped' } }), state);
  assert.throws(() => collectCardioResult(without, timestamp));
});

