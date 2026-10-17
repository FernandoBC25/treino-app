import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { buildWorkoutHistory } from '../src/features/workout/history.ts';
import { buildHomeTimeline, prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { simulatedInstant } from '../src/app/clock/simulation.ts';
import { createLocalRoutineRepository, createLocalSessionRepository } from '../src/data/repositories/localRepositories.ts';
import { createWorkoutStore } from '../src/features/workout/state/workoutStore.ts';

const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
const at = (date: string) => simulatedInstant(date, user.timeZone);
function disk() { const data = new Map<string, string>(); return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } }; }

test('histórico ordena evidências, distingue resumo/incompleto/concluído/descanso e exclui futuro', async () => {
  const storage = disk(); const routines = createLocalRoutineRepository(storage, 'routines', [mockSequencedRoutine]);
  for (const date of ['2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08', '2026-10-09']) await routines.observeForDate!(user.id, date, 'real');
  const prepared = prepareRoutineStart(user, mockSequencedRoutine, [], 'prepared', at('2026-10-05'));
  const incomplete = { ...prepareRoutineStart(user, mockSequencedRoutine, [], 'incomplete', at('2026-10-06')), executionStarted: true };
  const complete = { ...prepareRoutineStart(user, mockSequencedRoutine, [], 'completed', at('2026-10-08')), status: 'completed' as const };
  const sessions = [prepared, incomplete, complete]; const unchanged = structuredClone(sessions);
  const entries = buildWorkoutHistory(await routines.getForUser(user.id), sessions, user.id, '2026-10-08', 'real');
  assert.deepEqual(entries.map((item) => item.date), ['2026-10-08', '2026-10-07', '2026-10-06', '2026-10-05']);
  assert.deepEqual(entries.map((item) => item.status), ['completed', 'rest', 'incomplete', 'missed']);
  assert.equal(entries[0].sequenceLabel, 'C'); assert.equal(entries[3].name, prepared.prescription.name);
  assert.deepEqual(sessions, unchanged);
});

test('dias desconhecidos não são reconstruídos da rotina atual; observações não criam sessões', async () => {
  const storage = disk(); const routineRepo = createLocalRoutineRepository(storage, 'routine', [mockSequencedRoutine]);
  const sessions = createLocalSessionRepository(storage, 'sessions');
  assert.deepEqual(buildWorkoutHistory(mockSequencedRoutine, [], user.id, '2026-10-16', 'real'), []);
  await routineRepo.observeForDate!(user.id, '2026-10-04', 'real');
  await routineRepo.observeForDate!(user.id, '2026-10-07', 'real');
  await routineRepo.observeForDate!(user.id, '2026-10-09', 'simulation');
  const routine = (await routineRepo.getForUser(user.id))!;
  assert.equal(routine.recordedDays?.length, 2);
  assert.deepEqual(buildWorkoutHistory(routine, [], user.id, '2026-10-16', 'real').map((item) => item.date), ['2026-10-07']);
  assert.deepEqual(buildWorkoutHistory(routine, [], user.id, '2026-10-16', 'simulation').map((item) => item.date), ['2026-10-09']);
  assert.deepEqual(await sessions.listForUser(user.id), []);
});

test('editar rotina preserva programação observada e snapshots/valores históricos ao reabrir', async () => {
  const storage = disk(); const routines = createLocalRoutineRepository(storage, 'r', [mockSequencedRoutine]);
  const staleDraft = (await routines.getForUser(user.id))!;
  await routines.observeForDate!(user.id, '2026-10-05', 'real');
  const sessions = createLocalSessionRepository(storage, 's');
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'old', at('2026-10-06'));
  const store = createWorkoutStore(sessions); store.dispatch({ type: 'restore-session', session });
  store.dispatch({ type: 'select-exercise', prescriptionId: session.prescription.exercises[0].id });
  store.dispatch({ type: 'update-set-draft', prescriptionId: session.prescription.exercises[0].id, setNumber: 1, field: 'loadKg', value: '35,5', recordedAt: at('2026-10-06').toISOString() });
  store.dispatch({ type: 'update-set-draft', prescriptionId: session.prescription.exercises[0].id, setNumber: 1, field: 'repetitions', value: '9', recordedAt: at('2026-10-06').toISOString() });
  staleDraft.sequence.reverse(); staleDraft.sequence.forEach((workout) => { workout.name = 'Mudou depois'; workout.exercises = []; });
  await routines.save(staleDraft); await routines.observeForDate!(user.id, '2026-10-05', 'real');
  const routine = await createLocalRoutineRepository(storage, 'r').getForUser(user.id);
  const records = await createLocalSessionRepository(storage, 's').listForUser(user.id);
  const entries = buildWorkoutHistory(routine, records, user.id, '2026-10-16', 'real');
  assert.equal(entries.find((item) => item.date === '2026-10-05')?.name, 'Peito + Tríceps');
  const historical = entries.find((item) => item.date === '2026-10-06')!;
  assert.equal(historical.status, 'incomplete'); assert.equal(historical.name, 'Costas + Bíceps');
  assert.equal(historical.sequenceLabel, 'B');
  assert.equal(historical.session?.exercises[0].sets[0].loadKg, 35.5);
  assert.equal(historical.session?.exercises[0].sets[0].repetitions, 9);
  assert.deepEqual(historical.session?.prescription, session.prescription);
});

test('pendência antiga real não bloqueia hoje; troca de sessão preserva antiga e não duplica hoje', async () => {
  const storage = disk(); const repository = createLocalSessionRepository(storage, 's');
  const old = { ...prepareRoutineStart(user, mockSequencedRoutine, [], 'old', at('2026-10-05')), executionStarted: true };
  const store = createWorkoutStore(repository); store.dispatch({ type: 'restore-session', session: old });
  const current = prepareRoutineStart(user, mockSequencedRoutine, [old], 'today', at('2026-10-06'));
  store.dispatch({ type: 'restore-session', session: current });
  assert.equal(store.getSnapshot().state.currentSessionId, 'today');
  const reopened = await createLocalSessionRepository(storage, 's').listForUser(user.id);
  assert.equal(reopened.length, 2); assert.equal(reopened.find((item) => item.id === 'old')?.status, 'in_progress');
  const timeline = buildHomeTimeline(mockSequencedRoutine, reopened, '2026-10-06', false);
  assert.equal(timeline[1].executionStarted, false); assert.equal(timeline[1].canStart, true);
  assert.equal(prepareRoutineStart(user, mockSequencedRoutine, reopened, 'duplicate', at('2026-10-06')).id, 'today');
  assert.equal(buildWorkoutHistory(mockSequencedRoutine, reopened, user.id, '2026-10-06', 'real')[1].status, 'incomplete');
});
