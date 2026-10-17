import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { buildHomeTimeline, prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { hasExecutionStarted } from '../src/features/workout/sessionProgress.ts';
import { simulatedInstant } from '../src/app/clock/simulation.ts';
import { createWorkoutStore } from '../src/features/workout/state/workoutStore.ts';
import { createLocalSessionRepository } from '../src/data/repositories/localRepositories.ts';

const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };

test('Home recolhida/expandida/recolhida mantém datas consecutivas e descanso sem alterar rotina', () => {
  const routine = structuredClone(mockSequencedRoutine);
  const collapsed = buildHomeTimeline(routine, [], '2026-10-06', false);
  assert.deepEqual(collapsed.map((item) => item.date), ['2026-10-05', '2026-10-06', '2026-10-07']);
  assert.deepEqual(collapsed.map((item) => item.label), ['A', 'B', '']);
  const expanded = buildHomeTimeline(routine, [], '2026-10-06', true);
  assert.deepEqual(expanded.map((item) => item.date), ['2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08', '2026-10-09']);
  assert.deepEqual(expanded.map((item) => item.label), ['A', 'B', '', 'C', 'D']);
  assert.deepEqual(buildHomeTimeline(routine, [], '2026-10-06', false), collapsed);
  assert.deepEqual(routine, mockSequencedRoutine);
  assert.ok(expanded.filter((item) => item.position !== 'today').every((item) => !item.canStart));
});

test('ontem respeita sessão concluída, ausência de execução e descanso', () => {
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'old', simulatedInstant('2026-10-05', user.timeZone));
  const completed = { ...session, status: 'completed' as const, completedAt: '2026-10-05T16:00:00Z' };
  assert.equal(buildHomeTimeline(mockSequencedRoutine, [completed], '2026-10-06', false)[0].status, 'completed');
  assert.equal(buildHomeTimeline(mockSequencedRoutine, [], '2026-10-06', false)[0].status, 'missed');
  assert.equal(buildHomeTimeline(mockSequencedRoutine, [], '2026-10-08', false)[0].status, 'rest');
  const wednesday = buildHomeTimeline(mockSequencedRoutine, [], '2026-10-07', false)[1];
  assert.equal(wednesday.status, 'rest'); assert.equal(wednesday.canStart, false);
});

test('visitar Resumo não inicia; entrar na execução persiste início e retoma sem duplicar', async () => {
  const entries = new Map<string, string>();
  const storage = { getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); } };
  const repository = createLocalSessionRepository(storage, 'isolated-home-test');
  const instant = simulatedInstant('2026-10-06', user.timeZone);
  const prepared = prepareRoutineStart(user, mockSequencedRoutine, [], 'prepared', instant);
  await repository.save(prepared);
  const fromSummary = (await repository.getById(prepared.id))!;
  assert.equal(hasExecutionStarted(fromSummary), false);
  assert.equal(buildHomeTimeline(mockSequencedRoutine, [fromSummary], '2026-10-06', false)[1].executionStarted, false);
  assert.equal(prepareRoutineStart(user, mockSequencedRoutine, [fromSummary], 'unused', instant).id, prepared.id);
  const store = createWorkoutStore(repository);
  store.dispatch({ type: 'restore-session', session: fromSummary });
  store.dispatch({ type: 'select-exercise', prescriptionId: prepared.prescription.exercises[0].id });
  const reopened = createLocalSessionRepository(storage, 'isolated-home-test');
  const executing = (await reopened.getById(prepared.id))!;
  assert.equal(hasExecutionStarted(executing), true);
  assert.equal(buildHomeTimeline(mockSequencedRoutine, [executing], '2026-10-06', false)[1].executionStarted, true);
  assert.equal(prepareRoutineStart(user, mockSequencedRoutine, [executing], 'duplicate', instant).id, prepared.id);
  assert.equal((await reopened.listForUser(user.id)).length, 1);
  assert.deepEqual(executing.prescription, prepared.prescription);
});

test('sessões antigas com valores e progresso são reconhecidas sem exigir migração', () => {
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'old', simulatedInstant('2026-10-06', user.timeZone));
  assert.equal(hasExecutionStarted(session), false);
  session.exercises[0].drafts = [{ setNumber: 1, loadKg: '40', repetitions: '10' }];
  assert.equal(hasExecutionStarted(session), true);
  assert.equal(session.executionStarted, undefined);
});
