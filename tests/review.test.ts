import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../src/features/workout/createSession.ts';
import { workoutReducer } from '../src/features/workout/state/workoutReducer.ts';
import { collectReview, getReviewDraft, finalizeReview } from '../src/features/workout/review.ts';
import { selectCanReview, selectDayAvailability } from '../src/features/workout/state/selectors.ts';
import { buildRoutineSequence } from '../src/features/routine/sequence.ts';
import type { Routine, WorkoutTemplate } from '../src/features/routine/types.ts';

const workout: WorkoutTemplate = { id: 'w', name: 'Personalizado', muscleGroups: [], cardio: null,
  exercises: [{ id: 'e', exerciseId: 'catalog', sets: 1, repetitionTarget: { kind: 'fixed', repetitions: 10 } }] };
const day = { id: 'mon', weekday: 1 as const, kind: 'workout' as const, workoutTemplateId: 'w' };
const routine: Routine = { id: 'r', userId: 'u', name: 'Semana', days: [day,
  { id: 'tue', weekday: 2, kind: 'workout', workoutTemplateId: 'w' }] };
const session = createSession({ id: 's', userId: 'u', routineId: 'r', day, workout,
  scheduledDate: '2026-09-28', today: '2026-09-28', startedAt: '2026-09-28T12:00:00Z' });
const initial = { currentSessionId: 's', sessions: [session] };
const completedAt = '2026-09-28T13:00:00Z';
const done = workoutReducer(initial, { type: 'complete-exercise', prescriptionId: 'e', completedAt });

test('salvar avaliação encerra em uma transição e preserva snapshot e registros', () => {
  let state = workoutReducer(initial, { type: 'record-set', prescriptionId: 'e', set: { setNumber: 1, loadKg: 42.5, repetitions: 8, completedAt } });
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'e', completedAt });
  state = workoutReducer(state, { type: 'update-review-draft', rating: 5, notes: '  Boa carga  ' });
  const before = state.sessions[0];
  state = workoutReducer(state, { type: 'finalize-review', review: collectReview(before), completedAt });
  const result = state.sessions[0];
  assert.equal(result.status, 'completed');
  assert.equal(result.completedAt, completedAt);
  assert.deepEqual(result.review, { rating: 5, notes: 'Boa carga' });
  assert.equal(result.reviewDecision, 'submitted');
  assert.deepEqual(result.exercises, before.exercises);
  assert.deepEqual(result.prescription, before.prescription);
  assert.equal(result.reviewDraft, undefined);
  assert.equal(workoutReducer(state, { type: 'finalize-review', review: null, completedAt }), state);
});

test('Agora não finaliza com null; Regular permanece nota 3', () => {
  const skipped = workoutReducer(done, { type: 'finalize-review', review: null, completedAt }).sessions[0];
  const regular = finalizeReview(done.sessions[0], { rating: 3 }, completedAt);
  assert.equal(skipped.status, 'completed');
  assert.equal(skipped.review, null);
  assert.equal(skipped.reviewDecision, 'skipped');
  assert.equal(regular.review?.rating, 3);
  assert.equal(regular.reviewDecision, 'submitted');
});

test('rascunho mantém uma nota e comentário ao voltar; sem nota não salva', () => {
  assert.throws(() => collectReview(done.sessions[0]));
  let state = workoutReducer(done, { type: 'update-review-draft', rating: 1, notes: 'Pouca energia' });
  state = workoutReducer(state, { type: 'select-exercise', prescriptionId: 'e' });
  state = workoutReducer(state, { type: 'update-review-draft', rating: 4 });
  assert.deepEqual(getReviewDraft(state.sessions[0]), { rating: 4, notes: 'Pouca energia' });
  state = workoutReducer(state, { type: 'update-review-draft', notes: 'a'.repeat(350) });
  assert.equal(getReviewDraft(state.sessions[0]).notes.length, 300);
  assert.throws(() => finalizeReview(state.sessions[0], { rating: 4, notes: 'a'.repeat(301) }, completedAt));
});

test('exercícios/cardio pendentes não finalizam; concluído/pulado/ausente permitem avaliar', () => {
  assert.equal(selectCanReview(session), false);
  assert.equal(workoutReducer(initial, { type: 'finalize-review', review: null, completedAt }), initial);
  assert.equal(selectCanReview(done.sessions[0]), true);
  const cardio = { ...done.sessions[0], prescription: { ...workout, cardio: { activity: 'Remo', targetMinutes: 10 } }, cardio: { status: 'pending' as const } };
  assert.throws(() => finalizeReview(cardio, null, completedAt));
  for (const status of ['completed', 'skipped'] as const) {
    const record = status === 'completed' ? { status, activity: 'Remo', minutes: 8, completedAt } : { status };
    const result = finalizeReview({ ...cardio, cardio: record }, null, completedAt);
    assert.deepEqual(result.cardio, record);
  }
  assert.throws(() => finalizeReview(done.sessions[0], null, 'invalid'));
});

test('Home deriva conclusão imediatamente e próximo dia permanece bloqueado', () => {
  const state = workoutReducer(done, { type: 'finalize-review', review: null, completedAt });
  assert.equal(selectDayAvailability(state, 'r', day, '2026-09-28', '2026-09-28'), 'completed');
  assert.equal(selectDayAvailability(state, 'r', routine.days[1], '2026-09-29', '2026-09-28'), 'locked');
  const sequence = buildRoutineSequence(routine, [workout], state.sessions, '2026-09-28');
  assert.ok(sequence.some((item) => item.date === '2026-09-28' && item.status === 'completed'));
});

