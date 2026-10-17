import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDayAvailability } from '../src/features/routine/availability.ts';
import { createSession } from '../src/features/workout/createSession.ts';
import { initialWorkoutState, workoutReducer } from '../src/features/workout/state/workoutReducer.ts';
import { selectDayAvailability, selectProgress } from '../src/features/workout/state/selectors.ts';
import { todayInTimeZone } from '../src/utils/date.ts';
import type { RoutineDay, WorkoutTemplate } from '../src/features/routine/types.ts';
import type { StartSessionInput } from '../src/features/workout/createSession.ts';

const monday: RoutineDay = { id: 'mon', weekday: 1, kind: 'workout', workoutTemplateId: 'custom' };
const tuesday: RoutineDay = { id: 'tue', weekday: 2, kind: 'workout', workoutTemplateId: 'custom' };
const rest: RoutineDay = { id: 'rest', weekday: 3, kind: 'rest' };
const workout: WorkoutTemplate = {
  id: 'custom', name: 'Treino arbitrário', muscleGroups: ['Grupo configurável'], cardio: null,
  exercises: [{ id: 'custom-1', exerciseId: 'exercise', sets: 2, repetitionTarget: { kind: 'fixed', repetitions: 10 } }],
};
const input: StartSessionInput = {
  id: 'session', userId: 'user', routineId: 'routine', day: monday, workout,
  scheduledDate: '2026-09-28', today: '2026-09-28', startedAt: '2026-09-28T12:00:00Z',
};

test('concluir segunda não libera terça; na terça a ocorrência fica disponível', () => {
  const completed = { ...createSession(input), status: 'completed' as const };
  const state = { currentSessionId: null, sessions: [completed] };
  assert.equal(selectDayAvailability(state, 'routine', tuesday, '2026-09-29', '2026-09-28'), 'locked');
  assert.equal(selectDayAvailability(state, 'routine', tuesday, '2026-09-29', '2026-09-29'), 'available');
  assert.equal(getDayAvailability(monday, '2026-09-28', '2026-09-29'), 'expired');
});

test('descanso participa da semana e não inicia sessão', () => {
  assert.equal(getDayAvailability(rest, '2026-09-30', '2026-09-30'), 'rest');
  assert.throws(() => createSession({ ...input, day: rest, scheduledDate: '2026-09-30', today: '2026-09-30' }));
  assert.throws(() => createSession({ ...input, day: tuesday, scheduledDate: '2026-09-29' }));
});

test('data civil usa o fuso do usuário e valida calendário e dia semanal', () => {
  assert.equal(todayInTimeZone('America/Sao_Paulo', new Date('2026-09-29T01:00:00Z')), '2026-09-28');
  assert.throws(() => getDayAvailability(monday, '2026-02-30', '2026-09-28'));
  assert.throws(() => getDayAvailability(monday, '2026-09-29', '2026-09-29'));
});

test('snapshot permanece estável quando a rotina muda', () => {
  const template = structuredClone(workout);
  const session = createSession({ ...input, workout: template });
  template.name = 'Rotina editada';
  template.exercises[0].sets = 5;
  assert.equal(session.prescription.name, 'Treino arbitrário');
  assert.equal(session.prescription.exercises[0].sets, 2);
});

test('séries são atualizadas sem duplicar progresso e conclusão exige avaliação', () => {
  let state = workoutReducer(initialWorkoutState, { type: 'start', input });
  const record = { setNumber: 1, repetitions: 10, loadKg: 0, completedAt: '2026-09-28T12:10:00Z' };
  state = workoutReducer(state, { type: 'record-set', prescriptionId: 'custom-1', set: record });
  state = workoutReducer(state, { type: 'record-set', prescriptionId: 'custom-1', set: { ...record, loadKg: 5 } });
  assert.equal(selectProgress(state.sessions[0]).performedSets, 1);
  assert.equal(selectProgress(state.sessions[0]).percentage, 0);
  state = workoutReducer(state, { type: 'record-set', prescriptionId: 'custom-1', set: { ...record, setNumber: 2 } });
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'custom-1', completedAt: record.completedAt });
  assert.equal(selectProgress(state.sessions[0]).percentage, 100);
  assert.equal(workoutReducer(state, { type: 'finish', completedAt: record.completedAt }), state);
  state = workoutReducer(state, { type: 'review', review: { rating: 4 } });
  state = workoutReducer(state, { type: 'finish', completedAt: record.completedAt });
  assert.equal(state.sessions[0].status, 'completed');
  assert.equal(workoutReducer(state, { type: 'start', input: { ...input, id: 'duplicate' } }), state);
});

test('cardio previsto deve ser registrado ou pulado antes de concluir', () => {
  let state = workoutReducer(initialWorkoutState, { type: 'start', input: {
    ...input, workout: { ...workout, exercises: [{ ...workout.exercises[0], sets: 1 }], cardio: { activity: 'Bicicleta', targetMinutes: 10 } },
  } });
  state = workoutReducer(state, { type: 'record-set', prescriptionId: 'custom-1', set: {
    setNumber: 1, repetitions: 10, loadKg: 10, completedAt: input.startedAt,
  } });
  state = workoutReducer(state, { type: 'review', review: { rating: 3 } });
  state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: 'custom-1', completedAt: input.startedAt });
  assert.equal(workoutReducer(state, { type: 'finish', completedAt: input.startedAt }), state);
  state = workoutReducer(state, { type: 'record-cardio', cardio: { status: 'skipped' } });
  assert.equal(workoutReducer(state, { type: 'finish', completedAt: input.startedAt }).sessions[0].status, 'completed');
});
