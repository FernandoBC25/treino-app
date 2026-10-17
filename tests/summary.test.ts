import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExerciseGroups, formatPrescription } from '../src/features/workout/summary.ts';
import { prepareWorkoutStart } from '../src/features/workout/prepareStart.ts';
import { initialWorkoutState, workoutReducer } from '../src/features/workout/state/workoutReducer.ts';
import type { Exercise, Routine, User, WorkoutTemplate } from '../src/features/routine/types.ts';

const user: User = { id: 'user', name: 'Pessoa', timeZone: 'America/Sao_Paulo' };
const workout: WorkoutTemplate = {
  id: 'arbitrary', name: 'Nome configurável', muscleGroups: ['Grupo A', 'Grupo B'], cardio: { activity: 'Caminhada', targetMinutes: 30 },
  exercises: [
    { id: 'p1', exerciseId: 'e1', sets: 4, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
    { id: 'p2', exerciseId: 'e2', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 10 } },
    { id: 'p3', exerciseId: 'e1', muscleGroup: 'Grupo A', sets: 2, repetitionTarget: { kind: 'fixed', repetitions: 8 } },
  ],
};
const catalog: Exercise[] = [
  { id: 'e1', name: 'Primeiro', muscleGroups: ['Grupo A', 'Secundário'] },
  { id: 'e2', name: 'Segundo', muscleGroups: ['Grupo B'] },
];
const routine: Routine = {
  id: 'routine', userId: user.id, name: 'Semanal', days: [
    { id: 'sat', weekday: 6, kind: 'workout', workoutTemplateId: workout.id },
    { id: 'sun', weekday: 0, kind: 'rest' },
  ],
};
const now = new Date('2026-10-03T12:00:00Z');

test('grupos são dinâmicos, não duplicam exercícios compostos e preservam a ordem', () => {
  const groups = buildExerciseGroups(workout, catalog);
  assert.deepEqual(groups.map((group) => group.name), ['Grupo A', 'Grupo B', 'Grupo A']);
  assert.deepEqual(groups.flatMap((group) => group.items.map((item) => item.prescription.id)), ['p1', 'p2', 'p3']);
  assert.equal(groups[0].items[0].status, 'pending');
  assert.equal(formatPrescription(workout.exercises[0]), '4 séries • 8–12 repetições');
  assert.equal(formatPrescription(workout.exercises[1]), '3 séries • 10 repetições');
  assert.throws(() => buildExerciseGroups(workout, []));
});

test('início cria snapshot com séries vazias, primeiro exercício e cardio pendente', () => {
  const template = structuredClone(workout);
  const plan = prepareWorkoutStart(user, routine, template, [], 'session', now);
  assert.ok(plan.input);
  assert.equal(plan.session.scheduledDate, '2026-10-03');
  assert.equal(plan.session.currentExerciseId, 'p1');
  assert.equal(plan.session.exercises[0].sets.length, 0);
  assert.equal(plan.session.cardio.status, 'pending');
  const state = workoutReducer(initialWorkoutState, { type: 'start', input: plan.input });
  assert.equal(state.sessions[0].currentExerciseId, 'p1');
  template.exercises.reverse();
  template.name = 'Editado';
  assert.equal(state.sessions[0].prescription.name, 'Nome configurável');
  assert.equal(plan.session.prescription.exercises[0].id, 'p1');
});

test('sessão existente é reutilizada; outro treino ativo e concluído impedem novo início', () => {
  const session = prepareWorkoutStart(user, routine, workout, [], 'existing', now).session;
  const reused = prepareWorkoutStart(user, routine, workout, [session], 'duplicate', now);
  assert.equal(reused.input, null);
  assert.equal(reused.session.id, 'existing');
  const restored = workoutReducer(initialWorkoutState, { type: 'restore-session', session });
  assert.equal(restored.currentSessionId, session.id);
  assert.equal(workoutReducer(restored, { type: 'restore-session', session }).sessions.length, 1);
  assert.throws(() => prepareWorkoutStart(user, routine, workout, [{ ...session, routineDayId: 'other' }], 'new', now));
  assert.throws(() => prepareWorkoutStart(user, routine, workout, [{ ...session, status: 'completed' }], 'new', now));
});

test('descanso, treino diferente e data em outro fuso não iniciam sessão', () => {
  assert.throws(() => prepareWorkoutStart(user, routine, workout, [], 'new', new Date('2026-10-04T12:00:00Z')));
  assert.throws(() => prepareWorkoutStart(user, routine, { ...workout, id: 'other' }, [], 'new', now));
  // Ainda é sexta no fuso do usuário, apesar de já ser sábado em UTC.
  assert.throws(() => prepareWorkoutStart(user, routine, workout, [], 'new', new Date('2026-10-03T01:00:00Z')));
});

test('treino sem cardio mantém o estado não aplicável e estados de exercício vêm da sessão', () => {
  const session = prepareWorkoutStart(user, routine, { ...workout, cardio: null }, [], 'new', now).session;
  assert.equal(session.cardio.status, 'not_applicable');
  const groups = buildExerciseGroups(session.prescription, catalog, session.exercises);
  assert.equal(groups[0].items[0].status, 'in_progress');
  assert.equal(groups[1].items[0].status, 'pending');
});
