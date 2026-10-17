import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLocalRoutineRepository, createLocalSessionRepository } from '../src/data/repositories/localRepositories.ts';
import { localKeys } from '../src/data/repositories/localStore.ts';
import { createSimulationRepositories } from '../src/data/repositories/simulationRepositories.ts';
import { createClockPreferences } from '../src/app/clock/clockPreferences.ts';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { simulatedInstant } from '../src/app/clock/simulation.ts';
import { createWorkoutStore } from '../src/features/workout/state/workoutStore.ts';
import { resumeSessionStep } from '../src/features/workout/flow.ts';

function storage() {
  const data = new Map<string, string>();
  return { data, getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
}
const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
const instant = simulatedInstant('2026-10-05', user.timeZone);
const fresh = () => prepareRoutineStart(user, mockSequencedRoutine, [], 'session', instant);

test('rotina/templates sobrevivem à recriação do repository; vazio explícito não volta aos mocks', async () => {
  const disk = storage();
  const first = createLocalRoutineRepository(disk, localKeys.routines, [mockSequencedRoutine]);
  const edited = (await first.getForUser(user.id))!;
  edited.name = 'Minha configuração'; edited.sequence.reverse(); edited.sequence[0].name = 'Push pessoal';
  edited.sequence[0].exercises[0].notes = 'Banco 3'; edited.sequence[0].exercises[0].sets = 5;
  edited.sequence[0].exercises[0].repetitionTarget = { kind: 'range', min: 8, max: 12 };
  edited.sequence[0].cardio = { activity: 'Bicicleta', targetMinutes: 22 };
  edited.days[3].kind = 'workout';
  await first.save(edited);
  assert.deepEqual(await createLocalRoutineRepository(disk, localKeys.routines, [mockSequencedRoutine]).getForUser(user.id), edited);
  assert.equal(edited.startDate, mockSequencedRoutine.startDate);
  const empty = storage(); const emptyRepo = createLocalRoutineRepository(empty, localKeys.routines);
  assert.equal(await emptyRepo.getForUser(user.id), null);
  assert.equal(await createLocalRoutineRepository(empty, localKeys.routines, [mockSequencedRoutine]).getForUser(user.id), null);
});

test('carga/reps parciais e posição são persistidas síncronas, antes de render/efeito/conclusão', async () => {
  const disk = storage(); const repo = createLocalSessionRepository(disk, localKeys.realSessions);
  const store = createWorkoutStore(repo); const session = fresh();
  store.dispatch({ type: 'restore-session', session });
  const exercise = session.prescription.exercises[0].id;
  store.dispatch({ type: 'update-set-draft', prescriptionId: exercise, setNumber: 1, field: 'loadKg', value: '12,5', recordedAt: instant.toISOString() });
  const immediatelyWritten = disk.getItem(localKeys.realSessions)!;
  assert.ok(immediatelyWritten.includes('12,5'));
  store.dispatch({ type: 'update-set-draft', prescriptionId: exercise, setNumber: 1, field: 'repetitions', value: '10', recordedAt: instant.toISOString() });
  store.dispatch({ type: 'complete-exercise', prescriptionId: exercise, completedAt: instant.toISOString() });
  const reloaded = (await createLocalSessionRepository(disk, localKeys.realSessions).getById(session.id))!;
  assert.equal(reloaded.exercises[0].sets[0].loadKg, 12.5);
  assert.equal(reloaded.exercises[0].drafts![0].repetitions, '10');
  assert.deepEqual(resumeSessionStep(reloaded), { kind: 'exercise', exerciseId: session.prescription.exercises[1].id });
  assert.equal(prepareRoutineStart(user, mockSequencedRoutine, [reloaded], 'duplicate', instant).id, session.id);
  await assert.rejects(repo.save({ ...reloaded, id: 'duplicate' }));
  assert.equal((await repo.listForUser(user.id)).length, 1);
});

test('snapshot antigo é imutável quando rotina é editada; conclusão e histórico sobrevivem à reabertura', async () => {
  const disk = storage(); const repo = createLocalSessionRepository(disk, localKeys.realSessions); const session = fresh();
  const store = createWorkoutStore(repo); store.dispatch({ type: 'restore-session', session });
  for (const exercise of session.prescription.exercises) store.dispatch({ type: 'complete-exercise', prescriptionId: exercise.id, completedAt: instant.toISOString() });
  assert.deepEqual(resumeSessionStep(store.getSnapshot().state.sessions[0]), { kind: 'cardio' });
  store.dispatch({ type: 'update-cardio-draft', field: 'minutes', value: '24' });
  const resumedCardio = (await createLocalSessionRepository(disk, localKeys.realSessions).getById(session.id))!;
  assert.equal(resumedCardio.cardioDraft?.minutes, '24');
  store.dispatch({ type: 'record-cardio', cardio: { status: 'skipped' } });
  assert.deepEqual(resumeSessionStep(store.getSnapshot().state.sessions[0]), { kind: 'review' });
  store.dispatch({ type: 'update-review-draft', rating: 5, notes: 'Ótimo' });
  assert.equal((await repo.getById(session.id))!.reviewDraft?.notes, 'Ótimo');
  store.dispatch({ type: 'finalize-review', review: { rating: 5, notes: 'Ótimo' }, completedAt: instant.toISOString() });
  const routines = createLocalRoutineRepository(disk, localKeys.routines, [mockSequencedRoutine]);
  const edited = (await routines.getForUser(user.id))!; edited.sequence[0].exercises[0].sets = 4; await routines.save(edited);
  const complete = (await createLocalSessionRepository(disk, localKeys.realSessions).getById(session.id))!;
  assert.equal(complete.status, 'completed'); assert.equal(complete.cardio.status, 'skipped');
  assert.equal(complete.review?.rating, 5); assert.deepEqual(complete.prescription, session.prescription);
  await assert.rejects(repo.save({ ...complete, prescription: edited.sequence[0] }));
  assert.equal((await repo.listForUser(user.id)).length, 1);
});

test('sessões simuladas e seleção persistem isoladas; reset DEV não apaga dados reais', async () => {
  const disk = storage(); const real = { sessions: createLocalSessionRepository(disk, localKeys.realSessions),
    user: { getCurrent: async () => user }, exercises: { list: async () => [] } };
  await real.sessions.save(fresh());
  const simulated = createSimulationRepositories(real, disk);
  const routine = structuredClone(mockSequencedRoutine); routine.sequence[0].cardio = null;
  const session = prepareRoutineStart(user, routine, [], 'sim', instant);
  const store = createWorkoutStore(simulated.sessions); store.dispatch({ type: 'restore-session', session });
  for (const exercise of session.prescription.exercises) store.dispatch({ type: 'complete-exercise', prescriptionId: exercise.id, completedAt: instant.toISOString() });
  store.dispatch({ type: 'finalize-review', review: null, completedAt: instant.toISOString() });
  const preferences = createClockPreferences(disk, { active: false, date: '2026-10-15' });
  preferences.write({ active: true, date: '2026-10-05' });
  assert.deepEqual(createClockPreferences(disk, { active: false, date: '2026-10-15' }).read(), { active: true, date: '2026-10-05' });
  const reopened = createSimulationRepositories(real, disk);
  assert.equal((await reopened.sessions.getById('sim'))!.status, 'completed');
  assert.equal(await real.sessions.getById('sim'), null);
  assert.equal(await reopened.sessions.getById('session'), null);
  await reopened.sessions.resetForDate!(user.id, routine.id, '2026-10-05');
  assert.ok(await real.sessions.getById('session'));
});

test('JSON inválido, versão desconhecida e estruturas inválidas são preservados e bloqueiam sobrescrita', async () => {
  for (const raw of ['{bad json', JSON.stringify({ version: 99, data: [] }), JSON.stringify({ version: 1, data: [{ id: 'broken' }] })]) {
    const disk = storage(); disk.setItem(localKeys.realSessions, raw);
    const repo = createLocalSessionRepository(disk, localKeys.realSessions);
    await assert.rejects(repo.listForUser(user.id), /preservados/);
    await assert.rejects(repo.save(fresh()), /preservados/);
    assert.equal(disk.getItem(localKeys.realSessions), raw);
    disk.setItem(localKeys.routines, raw);
    const routines = createLocalRoutineRepository(disk, localKeys.routines, [mockSequencedRoutine]);
    await assert.rejects(routines.getForUser(user.id)); await assert.rejects(routines.save(mockSequencedRoutine));
    assert.equal(disk.getItem(localKeys.routines), raw);
  }
});

test('falha de quota/acesso é informada e preserva dados salvos e edição na memória', async () => {
  const disk = storage(); const repo = createLocalSessionRepository(disk, localKeys.realSessions); const session = fresh(); await repo.save(session);
  const before = disk.getItem(localKeys.realSessions);
  const failing = createLocalSessionRepository({ getItem: disk.getItem, setItem: () => { throw new Error('QuotaExceededError'); } }, localKeys.realSessions);
  const store = createWorkoutStore(failing); store.dispatch({ type: 'restore-session', session });
  store.dispatch({ type: 'update-set-draft', prescriptionId: session.prescription.exercises[0].id, setNumber: 1, field: 'loadKg', value: '40', recordedAt: instant.toISOString() });
  assert.match(store.getSnapshot().saveError!, /Não foi possível salvar/);
  assert.equal(store.getSnapshot().state.sessions[0].exercises[0].drafts?.[0].loadKg, '40');
  assert.equal(disk.getItem(localKeys.realSessions), before);
  const denied = createLocalSessionRepository({ getItem: () => { throw new Error(); }, setItem: disk.setItem }, 'denied');
  await assert.rejects(denied.listForUser(user.id), /acessar/);
});
