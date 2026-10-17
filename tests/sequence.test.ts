import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoutineSequence } from '../src/features/routine/sequence.ts';
import { createSession } from '../src/features/workout/createSession.ts';
import type { Routine, WorkoutTemplate } from '../src/features/routine/types.ts';

const workout: WorkoutTemplate = {
  id: 'arbitrary', name: 'Nome editável', muscleGroups: [], cardio: null,
  exercises: [{ id: 'one', exerciseId: 'exercise', sets: 2, repetitionTarget: { kind: 'fixed', repetitions: 8 } }],
};
const routine: Routine = {
  id: 'routine', userId: 'user', name: 'Exemplo',
  days: [
    { id: 'mon', kind: 'workout', weekday: 1, workoutTemplateId: workout.id },
    { id: 'tue', kind: 'workout', weekday: 2, workoutTemplateId: workout.id },
    { id: 'wed', kind: 'rest', weekday: 3 },
  ],
};
const previous = createSession({
  id: 'previous', userId: 'user', routineId: 'routine', day: routine.days[0], workout,
  today: '2026-09-28', scheduledDate: '2026-09-28', startedAt: '2026-09-28T12:00:00Z',
});

test('estado anterior deriva do histórico: concluído, parcial e não realizado', () => {
  const states = [
    buildRoutineSequence(routine, [workout], [{ ...previous, status: 'completed' }], '2026-09-29')[0].status,
    buildRoutineSequence(routine, [workout], [{ ...previous, exercises: [{
      prescriptionId: 'one', status: 'in_progress', sets: [{ setNumber: 1, repetitions: 8, loadKg: 10, completedAt: previous.startedAt }],
    }] }], '2026-09-29')[0].status,
    buildRoutineSequence(routine, [workout], [], '2026-09-29')[0].status,
  ];
  assert.deepEqual(states, ['completed', 'partial', 'missed']);
});

test('treino de hoje inicia, descanso nunca inicia e futuro continua bloqueado', () => {
  const items = buildRoutineSequence(routine, [workout], [], '2026-09-28');
  assert.equal(items.find((item) => item.position === 'today')?.canStart, true);
  assert.equal(items.find((item) => item.position === 'next')?.status, 'locked');
  const afterCompletion = buildRoutineSequence(routine, [workout], [{ ...previous, status: 'completed' }], '2026-09-28');
  assert.equal(afterCompletion.find((item) => item.position === 'today')?.canStart, false);
  assert.equal(afterCompletion.find((item) => item.position === 'next')?.canStart, false);
  const restDay = buildRoutineSequence(routine, [workout], [], '2026-09-30').find((item) => item.position === 'today');
  assert.equal(restDay?.status, 'rest');
  assert.equal(restDay?.workout, null);
  assert.equal(restDay?.canStart, false);
});

test('sequência atravessa semanas e preserva nomes e imagens dos dados', () => {
  const template = { ...workout, image: { src: '/example.png', alt: 'Equipamento' } };
  const items = buildRoutineSequence(routine, [template], [], '2026-09-28');
  assert.equal(items[0].date, '2026-09-23');
  assert.equal(items[0].status, 'rest');
  assert.equal(items[1].workout?.name, template.name);
  assert.equal(items[1].workout?.image?.src, '/example.png');
  assert.equal(items[2].date, '2026-09-29');
});
