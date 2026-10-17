import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changeSimulation, simulatedInstant } from '../src/app/clock/simulation.ts';
import { todayInTimeZone, addDays } from '../src/utils/date.ts';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { buildManagedTimeline, prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { createSessionRepository } from '../src/data/repositories/sessionRepository.ts';
import { createSimulationRepositories } from '../src/data/repositories/simulationRepositories.ts';
import { createSequencedRoutineRepository } from '../src/data/repositories/sequencedRoutineRepository.ts';
import { workoutReducer, initialWorkoutState } from '../src/features/workout/state/workoutReducer.ts';
import type { Repositories } from '../src/data/repositories/contracts.ts';

const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
const current = (date: string) => buildManagedTimeline(mockSequencedRoutine, [], date).find((item) => item.position === 'today');

test('simulador usa calendário oficial: segunda A, terça B, descanso e domingo A → segunda B', () => {
  const before = structuredClone(mockSequencedRoutine);
  assert.equal(current('2026-10-05')?.label, 'A');
  assert.equal(current(addDays('2026-10-05', 1))?.label, 'B');
  assert.equal(current('2026-10-07')?.status, 'rest');
  assert.equal(current('2026-10-07')?.canStart, false);
  assert.equal(current('2026-10-11')?.label, 'A');
  assert.equal(current(addDays('2026-10-11', 1))?.label, 'B');
  assert.equal(buildManagedTimeline(mockSequencedRoutine, [], '2026-10-06').find((item) => item.position === 'previous')?.status, 'missed');
  assert.equal(current('2026-10-04'), undefined);
  assert.deepEqual(mockSequencedRoutine, before);
});

test('instante simulado usa data civil correta inclusive em fusos extremos e horário de verão', () => {
  for (const zone of ['America/Sao_Paulo', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
    for (const date of ['2026-10-06', '2026-03-08', '2026-11-01']) {
      assert.equal(todayInTimeZone(zone, simulatedInstant(date, zone)), date);
    }
  }
  assert.throws(() => simulatedInstant('2026-02-30', user.timeZone));
});

test('troca de data é livre, com bloqueio apenas durante a criação assíncrona da sessão', () => {
  const active = { active: true, date: '2026-10-06' };
  assert.throws(() => changeSimulation(active, { ...active, date: '2026-10-07' }, true));
  assert.throws(() => changeSimulation(active, { ...active, active: false }, true));
  assert.throws(() => changeSimulation({ ...active, active: false }, active, true));
  assert.deepEqual(changeSimulation(active, active, true), active);
  assert.deepEqual(changeSimulation(active, { ...active, date: '2026-10-07' }, false), { active: true, date: '2026-10-07' });
  assert.throws(() => changeSimulation(active, { ...active, date: '' }, false));
});

test('simulador permite dois dias pendentes e retoma a sessão original com seus dados', async () => {
  const repository = createSessionRepository();
  const monday = simulatedInstant('2026-10-05', user.timeZone);
  const tuesday = simulatedInstant('2026-10-06', user.timeZone);
  const original = prepareRoutineStart(user, mockSequencedRoutine, [], 'monday', monday, true);
  let state = workoutReducer(initialWorkoutState, { type: 'restore-session', session: original });
  state = workoutReducer(state, { type: 'update-set-draft', prescriptionId: original.prescription.exercises[0].id,
    setNumber: 1, field: 'loadKg', value: '40', recordedAt: monday.toISOString() });
  await repository.save(state.sessions[0]);
  const records = await repository.listForUser(user.id);
  assert.equal(prepareRoutineStart(user, mockSequencedRoutine, records, 'real-today', tuesday).scheduledDate, '2026-10-06');
  const next = prepareRoutineStart(user, mockSequencedRoutine, records, 'tuesday', tuesday, true);
  await repository.save(next);
  const resumed = prepareRoutineStart(user, mockSequencedRoutine, await repository.listForUser(user.id), 'unused', monday, true);
  assert.equal(resumed.id, 'monday');
  assert.equal(resumed.scheduledDate, '2026-10-05');
  assert.equal(resumed.exercises[0].drafts?.[0].loadKg, '40');
  assert.equal(resumed.status, 'in_progress');
  assert.equal(next.scheduledDate, '2026-10-06');
  assert.equal((await repository.listForUser(user.id)).length, 2);
  assert.deepEqual(changeSimulation({ active: true, date: '2026-10-05' }, { active: true, date: '2026-10-06' }, false),
    { active: true, date: '2026-10-06' });
});

test('sessão simulada conclui na data selecionada, preserva resultado ao avançar/voltar e não contamina sessões reais', async () => {
  const real: Repositories = { user: { getCurrent: async () => user }, exercises: { list: async () => [] },
    managedRoutine: createSequencedRoutineRepository([mockSequencedRoutine]), sessions: createSessionRepository() };
  const simulated = createSimulationRepositories(real);
  const realSession = prepareRoutineStart(user, mockSequencedRoutine, [], 'real', simulatedInstant('2026-10-12', user.timeZone));
  await real.sessions.save(realSession);
  const instant = simulatedInstant('2026-10-06', user.timeZone);
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'simulated', instant);
  assert.equal(session.scheduledDate, '2026-10-06');
  assert.equal(todayInTimeZone(user.timeZone, new Date(session.startedAt)), '2026-10-06');
  let state = workoutReducer(initialWorkoutState, { type: 'restore-session', session });
  for (const exercise of session.prescription.exercises) {
    state = workoutReducer(state, { type: 'complete-exercise', prescriptionId: exercise.id, completedAt: instant.toISOString() });
  }
  state = workoutReducer(state, { type: 'finalize-review', review: null, completedAt: instant.toISOString() });
  await simulated.sessions.save(state.sessions[0]);
  const records = await simulated.sessions.listForUser(user.id);
  assert.equal(buildManagedTimeline(mockSequencedRoutine, records, '2026-10-07').find((item) => item.position === 'previous')?.status, 'completed');
  assert.equal(buildManagedTimeline(mockSequencedRoutine, records, '2026-10-06').find((item) => item.position === 'today')?.status, 'completed');
  assert.equal(buildManagedTimeline(mockSequencedRoutine, await real.sessions.listForUser(user.id), '2026-10-06').find((item) => item.position === 'today')?.status, 'current');
  assert.equal(await real.sessions.getById('simulated'), null);
  assert.equal(await simulated.sessions.getById('real'), null);
  assert.ok(await real.sessions.getById('real'));
  assert.equal(await simulated.sessions.getById('simulated') !== null, true);
  assert.equal(simulated.managedRoutine, real.managedRoutine);
  assert.deepEqual(await real.managedRoutine!.getForUser(user.id), mockSequencedRoutine);
});
