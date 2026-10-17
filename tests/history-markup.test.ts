import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { prepareRoutineStart } from '../src/features/workout/routineIntegration.ts';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { simulatedInstant } from '../src/app/clock/simulation.ts';
import type { HistoryStatus } from '../src/features/workout/history.ts';

let server: ViteDevServer;
before(async () => { server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' }); });
after(async () => { await server?.close(); });

test('ícones dos detalhes permanecem limitados sem ancestral/CSS; componentes carregam seus estilos', async () => {
  const { SessionHistoryDetails } = await server.ssrLoadModule('/src/pages/workout-history/components/SessionHistoryDetails.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'bounded', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  session.cardio = { status: 'completed', activity: 'Esteira', minutes: 30, speedKmh: 5, inclinePercent: 0, completedAt: session.startedAt };
  session.review = { rating: 4, notes: 'Observação longa '.repeat(40) };
  const original = structuredClone(session);
  // Render the components alone: icon sizing must not rely on the route wrapper.
  const html = renderToStaticMarkup(createElement(SessionHistoryDetails, { session, catalog: [] }));
  const icons = html.match(/<svg\b[^>]*>/g) ?? [];
  assert.equal(icons.length, 7);
  for (const icon of icons) {
    assert.match(icon, /width:(20|24|32)px;height:\1px/);
    assert.match(icon, /max-width:(20|24|32)px;max-height:\1px/);
  }
  for (const component of ['HistorySessionHeader', 'SessionHistoryDetails', 'HistoryCardioPanel']) {
    const source = await readFile(new URL(`../src/pages/workout-history/components/${component}.tsx`, import.meta.url), 'utf8');
    assert.match(source, /import '\.\.\/history-detail\.css'/);
  }
  assert.deepEqual(session, original);
});

test('quatro tipos de card são links completos, com data curta, status/ícone e fundo CSS branco', async () => {
  const { HistoryDayCard } = await server.ssrLoadModule('/src/pages/workout-history/components/HistoryDayCard.tsx');
  for (const status of ['completed', 'incomplete', 'missed', 'rest'] as HistoryStatus[]) {
    const html = renderToStaticMarkup(createElement(MemoryRouter, {}, createElement(HistoryDayCard, { entry: { id: 'example', date: '2026-10-16', name: 'Superior completo com nome personalizado longo', status } })));
    assert.match(html, new RegExp(`history-${status}`)); assert.match(html, /16\/10/); assert.match(html, /Sex\./);
    assert.match(html, /Superior completo com nome personalizado longo/); assert.match(html, /href="\/historico\/example"/);
    assert.ok((html.match(/<svg/g) ?? []).length >= 2); assert.doesNotMatch(html, /<button/);
  }
  const css = await readFile(new URL('../src/pages/workout-history/history.css', import.meta.url), 'utf8');
  assert.match(css, /border: 2px solid var\(--history-status\)/); assert.match(css, /background: #fff/);
  for (const status of ['completed', 'incomplete', 'missed', 'rest']) {
    assert.doesNotMatch(css.match(new RegExp(`\\.history-${status} \\{([^}]+)\\}`))![1], /background|gradient|shadow/);
  }
});

test('detalhe exibe números reais, cardio e avaliação do snapshot sem controles de edição/retomada', async () => {
  const { SessionHistoryDetails } = await server.ssrLoadModule('/src/pages/workout-history/components/SessionHistoryDetails.tsx');
  const { HistorySessionHeader } = await server.ssrLoadModule('/src/pages/workout-history/components/HistorySessionHeader.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'old', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  const plan = session.prescription.exercises[0]; assert.ok('name' in plan); plan.name = 'Supino antigo';
  session.exercises[0].sets = [{ setNumber: 2, loadKg: 42.5, repetitions: 9, completedAt: session.startedAt }];
  session.cardio = { status: 'completed', activity: 'Bicicleta antiga', minutes: 18, speedKmh: 5, inclinePercent: 1, completedAt: session.startedAt };
  session.review = { rating: 5, notes: 'Comentário registrado' };
  const html = renderToStaticMarkup(createElement('div', {}, createElement(HistorySessionHeader, { entry: { id: 'old', date: session.scheduledDate, name: session.prescription.name, status: 'completed', session } }), createElement(SessionHistoryDetails, { session, catalog: [] })));
  assert.match(html, /Supino antigo/); assert.match(html, /42,5/); assert.match(html, />9</);
  assert.match(html, /Bicicleta antiga/); assert.match(html.replace(/<[^>]*>/g, ''), /18 min/); assert.match(html, /Excelente/); assert.match(html, /Comentário registrado/);
  assert.doesNotMatch(html, /<input|<button|<textarea|Continuar treino|Iniciar treino|Excluir|Editar/);
  assert.equal((html.match(/<tbody><tr/g) ?? []).length, 1);
});

test('cabeçalho reutiliza os cinco rostos/classificações e omite rosto quando não há avaliação', async () => {
  const { HistorySessionHeader } = await server.ssrLoadModule('/src/pages/workout-history/components/HistorySessionHeader.tsx');
  const { RatingFace, options } = await server.ssrLoadModule('/src/pages/workout-review/components/RatingPicker.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'header', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  const entry = { id: 'header', date: session.scheduledDate, name: 'Superior personalizado com nome longo', status: 'incomplete' as const, session };
  for (const option of options) {
    session.review = { rating: option.value };
    const html = renderToStaticMarkup(createElement(HistorySessionHeader, { entry }));
    assert.match(html, /dateTime="2026-10-05"/); assert.match(html, /5 de outubro de 2026/); assert.match(html, /Superior personalizado com nome longo/); assert.match(html, /Incompleto/);
    assert.ok(html.includes(`${option.label} · ${option.value}/5`));
    assert.ok(html.includes(renderToStaticMarkup(createElement(RatingFace, { value: option.value }))));
  }
  session.review = null;
  const noRating = renderToStaticMarkup(createElement(HistorySessionHeader, { entry }));
  assert.doesNotMatch(noRating, /history-session-face|history-session-rating|\/5/);
  for (const status of ['rest', 'missed'] as const) {
    const html = renderToStaticMarkup(createElement(HistorySessionHeader, { entry: { id: status, name: status === 'rest' ? 'Dia de descanso' : 'Treino não realizado', date: entry.date, status } }));
    assert.match(html, new RegExp(`history-${status}`)); assert.doesNotMatch(html, /history-session-face/);
  }
});

test('exercícios mantêm séries distintas, precisão e contagem real; exercícios vazios não criam tabela', async () => {
  const { SessionHistoryDetails } = await server.ssrLoadModule('/src/pages/workout-history/components/SessionHistoryDetails.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'sets', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  session.exercises[0].sets = [{ setNumber: 1, repetitions: 11, loadKg: 11, completedAt: session.startedAt }, { setNumber: 2, repetitions: 9, loadKg: 12.345, completedAt: session.startedAt }];
  session.exercises[1].drafts = [{ setNumber: 1, loadKg: '17,5', repetitions: '' }];
  const original = structuredClone(session);
  const html = renderToStaticMarkup(createElement(SessionHistoryDetails, { session, catalog: [] }));
  assert.match(html, /2 séries registradas/); assert.match(html, /12,345/); assert.match(html, />11</); assert.match(html, />9</);
  assert.match(html, /history-exercise-heading/); assert.match(html, /Nenhuma série registrada/); assert.match(html, /Rascunho da série 1/);
  assert.equal((html.match(/<table/g) ?? []).length, 1); assert.doesNotMatch(html, /<img/);
  assert.deepEqual(session, original);
});

test('cardio mostra apenas métricas armazenadas, preserva zero e diferencia ausência/pendência/pulado', async () => {
  const { HistoryCardioPanel } = await server.ssrLoadModule('/src/pages/workout-history/components/HistoryCardioPanel.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'cardio', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  session.cardio = { status: 'completed', activity: 'Esteira', minutes: 18, completedAt: session.startedAt };
  const durationOnly = renderToStaticMarkup(createElement(HistoryCardioPanel, { session }));
  assert.match(durationOnly, /Duração registrada/); assert.doesNotMatch(durationOnly, /Velocidade registrada|Inclinação registrada|Distância|Calorias|média/);
  assert.equal((durationOnly.match(/class="history-cardio-metric"/g) ?? []).length, 1);
  session.cardio.speedKmh = 5; session.cardio.inclinePercent = 0;
  const recorded = renderToStaticMarkup(createElement(HistoryCardioPanel, { session }));
  assert.match(recorded, /Velocidade registrada/); assert.match(recorded, /Inclinação registrada/); assert.match(recorded, />0 /);
  session.cardio = { status: 'pending' };
  assert.match(renderToStaticMarkup(createElement(HistoryCardioPanel, { session })), /previsto, mas não concluído/);
  session.cardio = { status: 'skipped' };
  assert.match(renderToStaticMarkup(createElement(HistoryCardioPanel, { session })), /não realizado \(opção registrada\)/);
  session.cardio = { status: 'not_applicable' }; session.prescription.cardio = null;
  const absent = renderToStaticMarkup(createElement(HistoryCardioPanel, { session }));
  assert.match(absent, /não previsto/); assert.doesNotMatch(absent, /class="history-cardio-panel"|class="history-cardio-metric"/);
});

test('comentário integral fica após cardio somente quando salvo; avaliação não aparece no rodapé', async () => {
  const { SessionHistoryDetails } = await server.ssrLoadModule('/src/pages/workout-history/components/SessionHistoryDetails.tsx');
  const session = prepareRoutineStart({ id: 'user-1', name: 'Fernando', timeZone: 'America/Sao_Paulo' }, mockSequencedRoutine, [], 'notes', simulatedInstant('2026-10-05', 'America/Sao_Paulo'));
  session.review = { rating: 4, notes: '  Treino tranquilo.\nSem dores.  ' };
  const html = renderToStaticMarkup(createElement(SessionHistoryDetails, { session, catalog: [] }));
  assert.match(html, /  Treino tranquilo\.\nSem dores\.  /);
  assert.ok(html.indexOf('Comentário do treino') > html.indexOf('history-cardio'));
  assert.doesNotMatch(html, /Avaliação final|history-session-face|Bom ·|4\/5/);
  session.review = { rating: 4 };
  assert.doesNotMatch(renderToStaticMarkup(createElement(SessionHistoryDetails, { session, catalog: [] })), /Comentário do treino/);
  session.review = null;
  assert.doesNotMatch(renderToStaticMarkup(createElement(SessionHistoryDetails, { session, catalog: [] })), /Comentário do treino/);
});
