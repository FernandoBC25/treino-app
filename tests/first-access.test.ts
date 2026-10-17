import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type ViteDevServer } from 'vite';
import { localKeys } from '../src/data/repositories/localStore.ts';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { getScheduledWorkoutForDate } from '../src/features/routine/schedule.ts';
import { getRoutinePreview } from '../src/features/routine/schedulePreview.ts';
import { buildWorkoutHistory } from '../src/features/workout/history.ts';
import { appendWorkout, createRoutineDraft, toggleRoutineDay } from '../src/features/routine/editing.ts';
import type { Repositories } from '../src/data/repositories/contracts.ts';

let server: ViteDevServer;
let createRepositories: () => Repositories;
const values = new Map<string, string>();
const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
before(async () => {
  // Isolated in-memory browser storage; never touches the user's browser.
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  } } });
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' });
  createRepositories = (await server.ssrLoadModule('/src/data/repositories/mockRepositories.ts')).createMockRepositories;
});
after(async () => {
  await server?.close();
  if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
  else Reflect.deleteProperty(globalThis, 'window');
});
const encode = (data: unknown) => JSON.stringify({ version: 1, data });
const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
const date = '2026-10-19';

test('primeiro acesso e reabertura não criam rotina, sessões ou dias fictícios', async () => {
  values.clear();
  for (let access = 0; access < 2; access++) {
    const repo = createRepositories();
    const routine = await repo.managedRoutine!.getForUser(user.id);
    assert.equal(routine, null);
    await repo.managedRoutine!.observeForDate!(user.id, date, 'real');
    const sessions = await repo.sessions.listForUser(user.id);
    assert.deepEqual(sessions, []);
    assert.equal(getScheduledWorkoutForDate(routine, date).kind, 'noRoutine');
    assert.ok(getRoutinePreview(routine, date).every(day => day.kind === 'noRoutine'));
    assert.deepEqual(buildWorkoutHistory(routine, sessions, user.id, date, 'real'), []);
    assert.throws(() => prepareRoutineStart(user, routine, [], 'not-created'), /Configure sua rotina/);
  }
  assert.equal(values.get(localKeys.routines), encode([]));
});

test('rotinas existentes (inclusive antigo seed) e sessões permanecem byte a byte', async () => {
  values.clear();
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'existing', new Date('2026-10-05T15:00:00Z'));
  session.exercises[0].sets = [{ setNumber: 1, loadKg: 17.5, repetitions: 10, completedAt: session.startedAt }];
  session.review = { rating: 4, notes: 'Comentário preservado' };
  values.set(localKeys.routines, encode([mockSequencedRoutine]));
  values.set(localKeys.realSessions, encode([session]));
  values.set(localKeys.simulatedSessions, encode([session]));
  const original = new Map(values);
  const repo = createRepositories();
  assert.deepEqual(await repo.managedRoutine!.getForUser(user.id), mockSequencedRoutine);
  assert.deepEqual(await repo.sessions.getById(session.id), session);
  assert.deepEqual(values, original);
  // Missing routine must not discard historical snapshots either.
  values.set(localKeys.routines, encode([]));
  assert.equal(await repo.managedRoutine!.getForUser(user.id), null);
  assert.equal(buildWorkoutHistory(null, await repo.sessions.listForUser(user.id), user.id, date, 'real').length, 1);
  assert.equal(values.get(localKeys.realSessions), original.get(localKeys.realSessions));
});

test('criação pelo domínio existente salva e reabre sem reintroduzir templates padrão', async () => {
  values.clear();
  const repo = createRepositories();
  let routine = appendWorkout(createRoutineDraft(user.id, date, 'my-routine'), 'my-workout');
  routine = toggleRoutineDay(routine, 1);
  routine.sequence[0] = { ...routine.sequence[0], name: 'Meu treino', muscleGroups: ['legs'],
    exercises: [{ id: 'my-exercise', name: 'Agachamento', muscleGroup: 'legs', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 10 } }] };
  await repo.managedRoutine!.save(routine);
  const reopened = await createRepositories().managedRoutine!.getForUser(user.id);
  assert.deepEqual(reopened, routine);
  const scheduled = getScheduledWorkoutForDate(reopened, date);
  assert.equal(scheduled.kind, 'workout');
  if (scheduled.kind === 'workout') assert.equal(scheduled.sequenceLabel, 'A');
  assert.equal(prepareRoutineStart(user, reopened, [], 'new-session', new Date(`${date}T15:00:00Z`)).prescription.name, 'Meu treino');
});

test('rotina inválida gera erro sem sobrescrever com vazio ou mock', async () => {
  values.clear(); values.set(localKeys.routines, 'invalid-json');
  await assert.rejects(createRepositories().managedRoutine!.getForUser(user.id), /preservados/);
  assert.equal(values.get(localKeys.routines), 'invalid-json');
});
