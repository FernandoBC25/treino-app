import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCalendarPreview, buildManagedTimeline, prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { simulatedInstant } from '../src/app/clock/simulation.ts';

test('prévia de segunda mostra A, B, descanso e C em quatro datas consecutivas', () => {
  const routine = structuredClone(mockSequencedRoutine);
  const preview = buildCalendarPreview(routine, [], '2026-10-05');
  assert.deepEqual(preview.map((item) => item.date), ['2026-10-05', '2026-10-06', '2026-10-07', '2026-10-08']);
  assert.deepEqual(preview.map((item) => item.label), ['A', 'B', '', 'C']);
  assert.deepEqual(preview.map((item) => item.status), ['current', 'locked', 'rest', 'locked']);
  assert.deepEqual(preview.map((item) => item.canStart), [true, false, false, false]);
  assert.equal(preview[2].workout, null);
  assert.deepEqual(routine, mockSequencedRoutine);
});

test('terça mantém quarta visível e próximo treino efetivo C; sábado não é omitido', () => {
  const tuesday = buildCalendarPreview(mockSequencedRoutine, [], '2026-10-06');
  assert.deepEqual(tuesday.map((item) => item.label), ['B', '', 'C', 'D']);
  assert.equal(tuesday[1].status, 'rest');
  assert.equal(buildManagedTimeline(mockSequencedRoutine, [], '2026-10-06').find((item) => item.position === 'next')?.label, 'C');
  const friday = buildCalendarPreview(mockSequencedRoutine, [], '2026-10-09');
  assert.deepEqual(friday.map((item) => item.label), ['D', '', 'A', 'B']);
  assert.equal(friday[1].date, '2026-10-10');
  assert.equal(friday[1].status, 'rest');
});

test('data simulada atualiza prévia e descanso não inicia; sessões existentes permanecem intactas', () => {
  const user = { id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' };
  const session = prepareRoutineStart(user, mockSequencedRoutine, [], 'test', simulatedInstant('2026-10-06', user.timeZone));
  const sessions = [session]; const before = structuredClone(sessions);
  const wednesday = buildCalendarPreview(mockSequencedRoutine, sessions, '2026-10-07');
  assert.equal(wednesday[0].status, 'rest');
  assert.equal(wednesday[0].position, 'today');
  assert.equal(wednesday[0].canStart, false);
  assert.equal(wednesday[1].label, 'C');
  assert.throws(() => prepareRoutineStart(user, mockSequencedRoutine, sessions, 'rest', simulatedInstant('2026-10-07', user.timeZone), true));
  assert.equal(buildCalendarPreview(mockSequencedRoutine, sessions, '2026-10-06')[0].sessionId, 'test');
  assert.deepEqual(sessions, before);
});
