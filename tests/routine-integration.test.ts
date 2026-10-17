import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { buildManagedTimeline, prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { buildExerciseGroups } from '../src/features/workout/summary.ts';
import { presentExercise } from '../src/features/workout/customPresentation.ts';
import { workoutReducer, initialWorkoutState } from '../src/features/workout/state/workoutReducer.ts';
import { nextExerciseStep, selectLastExerciseHistory } from '../src/features/workout/execution.ts';
import { createSessionRepository } from '../src/data/repositories/sessionRepository.ts';
import type { SequencedRoutine, User } from '../src/features/routine/types.ts';
import type { WorkoutState } from '../src/features/workout/types.ts';

const user: User = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
const now = new Date('2026-10-05T12:00:00Z');
const custom: SequencedRoutine = { ...structuredClone(mockSequencedRoutine), sequence: [{ id: 'push', name: 'Push personalizado', muscleGroups: ['chest', 'shoulders', 'triceps'],
  exercises: [
    { id: 'smith', name: 'Supino Smith', muscleGroup: 'chest', sets: 4, repetitionTarget: { kind: 'range', min: 8, max: 10 }, notes: 'Banco na posição 3' },
    { id: 'lateral', name: 'Elevação lateral', muscleGroup: 'shoulders', sets: 3, repetitionTarget: { kind: 'range', min: 10, max: 12 } },
    { id: 'corda', name: 'Tríceps corda', muscleGroup: 'triceps', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 10 } },
  ], cardio: { activity: 'Cardio livre', targetMinutes: 20 } }] };

test('rotina incompleta, sem dias ativos ou sem exercícios não cria sessão', () => {
  const empty = structuredClone(mockSequencedRoutine);
  empty.sequence = [];
  assert.deepEqual(buildManagedTimeline(empty, [], '2026-10-05'), []);
  assert.throws(() => prepareRoutineStart(user, empty, [], 'empty', now));
  const inactive = structuredClone(mockSequencedRoutine);
  inactive.days = inactive.days.map((day) => ({ ...day, kind: 'rest' }));
  assert.deepEqual(buildManagedTimeline(inactive, [], '2026-10-05'), []);
  assert.throws(() => prepareRoutineStart(user, inactive, [], 'inactive', now));
  const noExercises = structuredClone(custom);
  noExercises.sequence[0].exercises = [];
  assert.equal(buildManagedTimeline(noExercises, [], '2026-10-05').find((item) => item.position === 'today')?.canStart, false);
  assert.throws(() => prepareRoutineStart(user, noExercises, [], 'no-exercises', now));
});

function execute(routine: SequencedRoutine, skipCardio = false): WorkoutState {
  const session = prepareRoutineStart(user, routine, [], 'session', now);
  let state = workoutReducer(initialWorkoutState, { type: 'restore-session', session });
  for (const exercise of session.prescription.exercises) {
    state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: exercise.id, setNumber: 1, field: 'loadKg', value: '12,5', recordedAt: now.toISOString() });
    state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: exercise.id, setNumber: 1, field: 'repetitions', value: '10', recordedAt: now.toISOString() });
    state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: exercise.id, completedAt: now.toISOString() });
  }
  if (session.prescription.cardio) state = workoutReducer(state, { type: 'record-cardio', cardio: skipCardio ? { status: 'skipped' }
    : { status: 'completed', activity: 'Cardio livre', minutes: 20, completedAt: now.toISOString() } });
  return workoutReducer(state, { type: 'finalize-review', review: null, completedAt: now.toISOString() });
}

test('Home usa calendário, treino perdido não pausa e próximo pula descanso', () => {
  const tuesday = buildManagedTimeline(mockSequencedRoutine, [], '2026-10-06');
  assert.equal(tuesday.find((item) => item.position === 'previous')?.status, 'missed');
  assert.equal(tuesday.find((item) => item.position === 'today')?.workout?.name, 'Costas + Bíceps');
  const friday = buildManagedTimeline(mockSequencedRoutine, [], '2026-10-09');
  assert.equal(friday.find((item) => item.position === 'next')?.date, '2026-10-11');
  assert.equal(friday.find((item) => item.position === 'next')?.label, 'A');
  const rest = buildManagedTimeline(mockSequencedRoutine, [], '2026-10-07');
  assert.equal(rest.find((item) => item.position === 'today')?.status, 'rest');
  assert.equal(rest.find((item) => item.position === 'today')?.canStart, false);
  assert.equal(rest.find((item) => item.position === 'next')?.label, 'C');
  assert.equal(buildManagedTimeline(mockSequencedRoutine, [], '2026-10-08').find((item) => item.position === 'previous')?.status, 'rest');
  assert.throws(() => prepareRoutineStart(user, mockSequencedRoutine, [], 'id', new Date('2026-10-07T12:00:00Z')));
  assert.throws(() => prepareRoutineStart(user, null, [], 'id', now));
});

test('Push personalizado atravessa snapshot, resumo, execução, cardio 20min, avaliação e Home concluída', () => {
  const session = prepareRoutineStart(user, custom, [], 'push-session', now);
  const groups = buildExerciseGroups(session.prescription, []);
  assert.deepEqual(groups.flatMap((group) => group.items.map((item) => item.exercise.name)), ['Supino Smith', 'Elevação lateral', 'Tríceps corda']);
  assert.deepEqual(session.prescription.exercises.map((item) => item.sets), [4, 3, 3]);
  assert.equal(session.prescription.cardio?.targetMinutes, 20);
  const shown = presentExercise(session.prescription.exercises[0]);
  assert.equal(shown?.instructions, undefined); assert.ok(shown?.image);
  const state = execute(custom); const complete = state.sessions[0];
  assert.equal(complete.status, 'completed'); assert.equal(complete.cardio.status, 'completed');
  assert.equal(buildManagedTimeline(custom, state.sessions, '2026-10-05').find((item) => item.position === 'today')?.status, 'completed');
  assert.equal(buildManagedTimeline(custom, state.sessions, '2026-10-05').find((item) => item.position === 'today')?.canStart, false);
  assert.throws(() => prepareRoutineStart(user, custom, state.sessions, 'duplicate', now));
});

test('retomar mantém dados e snapshot; mudanças só atingem próximas sessões', () => {
  const routine = structuredClone(custom); const original = prepareRoutineStart(user, routine, [], 'old', now);
  let state = workoutReducer(initialWorkoutState, { type: 'restore-session', session: original });
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: 'smith', setNumber: 1, field: 'loadKg', value: '40', recordedAt: now.toISOString() });
  routine.sequence[0].name = 'Novo nome'; routine.sequence[0].exercises[0].sets = 5;
  routine.sequence[0].exercises[0].repetitionTarget = { kind: 'fixed', repetitions: 8 }; routine.sequence[0].cardio = null;
  const resumed = prepareRoutineStart(user, routine, state.sessions, 'not-used', now);
  assert.equal(resumed.id, 'old'); assert.equal(resumed.prescription.name, 'Push personalizado');
  assert.equal(resumed.prescription.exercises[0].sets, 4); assert.equal(resumed.exercises[0].drafts?.[0].loadKg, '40');
  const future = prepareRoutineStart(user, routine, [], 'future', new Date('2026-10-06T12:00:00Z'));
  assert.equal(future.prescription.exercises[0].sets, 5); assert.equal(future.prescription.cardio, null);
});

test('sessão finalizada com 3×10 permanece intacta após editar para 4×8; nova sessão recebe edição', () => {
  const routine = structuredClone(custom);
  routine.sequence[0].exercises[0].sets = 3;
  routine.sequence[0].exercises[0].repetitionTarget = { kind: 'fixed', repetitions: 10 };
  const old = execute(routine).sessions[0]; const before = structuredClone(old);
  routine.sequence[0].exercises[0].sets = 4;
  routine.sequence[0].exercises[0].repetitionTarget = { kind: 'fixed', repetitions: 8 };
  const future = prepareRoutineStart(user, routine, [old], 'next', new Date('2026-10-06T12:00:00Z'));
  assert.deepEqual(old, before);
  assert.equal(old.prescription.exercises[0].sets, 3);
  assert.deepEqual(old.prescription.exercises[0].repetitionTarget, { kind: 'fixed', repetitions: 10 });
  assert.equal(future.prescription.exercises[0].sets, 4);
  assert.deepEqual(future.prescription.exercises[0].repetitionTarget, { kind: 'fixed', repetitions: 8 });
});

test('sem cardio vai à avaliação; cardio pulado não bloqueia; 1/3/6/10 exercícios e séries são dinâmicos', () => {
  for (const count of [1, 3, 6, 10]) {
    const variant = structuredClone(custom); variant.sequence[0].cardio = null;
    variant.sequence[0].exercises = Array.from({ length: count }, (_, index) => ({ ...custom.sequence[0].exercises[0], id: 'exercise-' + index, sets: index % 2 ? 5 : 2 }));
    const session = prepareRoutineStart(user, variant, [], 's', now);
    assert.equal(session.prescription.exercises.length, count);
    assert.equal(nextExerciseStep(session, session.prescription.exercises.at(-1)!.id).kind, 'review');
    assert.equal(execute(variant).sessions[0].status, 'completed');
  }
  assert.equal(execute(custom, true).sessions[0].status, 'completed');
});

test('histórico de exercício personalizado usa ID estável, não posição/nome', () => {
  const old = execute(custom).sessions[0]; const current = prepareRoutineStart(user, custom, [], 'next', new Date('2026-10-06T12:00:00Z'));
  old.prescription.exercises.reverse();
  const found = selectLastExerciseHistory([old], current, 'smith');
  assert.equal(found?.sets[0].loadKg, 12.5); assert.equal(found?.date, '2026-10-05');
  assert.equal(selectLastExerciseHistory([old], current, 'missing'), null);
});

test('reset só remove sessões do usuário/rotina/data; produção não expõe método de reset', async () => {
  const completed = execute(custom).sessions[0];
  const otherDay = { ...structuredClone(completed), id: 'other-day', scheduledDate: '2026-10-06' };
  const otherUser = { ...structuredClone(completed), id: 'other-user', userId: 'another' };
  const repository = createSessionRepository([completed, otherDay, otherUser], true);
  await repository.resetForDate!(user.id, custom.id, '2026-10-05');
  assert.equal(await repository.getById(completed.id), null);
  assert.ok(await repository.getById(otherDay.id)); assert.ok(await repository.getById(otherUser.id));
  const state = workoutReducer({ currentSessionId: completed.id, sessions: [completed, otherDay, otherUser] }, { type: 'reset-date', userId: user.id, routineId: custom.id, date: '2026-10-05' });
  assert.equal(state.sessions.length, 2); assert.equal(state.currentSessionId, null);
  assert.equal(createSessionRepository().resetForDate, undefined);
  assert.equal(prepareRoutineStart(user, custom, [], 'again', now).status, 'in_progress');
});
