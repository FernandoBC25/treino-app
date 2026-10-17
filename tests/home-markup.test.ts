import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mockSequencedRoutine } from '../src/data/mocks/sequencedRoutine.ts';
import { buildHomeTimeline } from '../src/features/workout/routineIntegration.ts';

let server: ViteDevServer;
before(async () => { server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' }); });
after(async () => { await server?.close(); });

test('timeline renderiza controle sem texto visível com nome acessível e aria-expanded', async () => {
  const { RoutinePath } = await server.ssrLoadModule('/src/pages/home/components/RoutinePath.tsx');
  for (const expanded of [false, true]) {
    const html = renderToStaticMarkup(createElement(RoutinePath, { items: buildHomeTimeline(mockSequencedRoutine, [], '2026-10-06', expanded),
      expanded, starting: false, onStart: () => {}, onToggle: () => {} }));
    assert.match(html, new RegExp(`aria-expanded="${expanded}"`));
    assert.match(html, new RegExp(`aria-label="Mostrar ${expanded ? 'menos' : 'mais'} dias"`));
    assert.equal((html.match(/<article /g) ?? []).length, expanded ? 5 : 3);
    const button = html.match(/<button[^>]*class="timeline-toggle"[^>]*>(.*?)<\/button>/s)![1];
    assert.equal(button.replace(/<[^>]*>/g, '').trim(), '');
  }
});

test('card preserva nome livre/ilustração de Outro e não renderiza linha redundante', async () => {
  const { WorkoutDayCard } = await server.ssrLoadModule('/src/pages/home/components/WorkoutDayCard.tsx');
  const routine = structuredClone(mockSequencedRoutine);
  routine.sequence[0].name = 'Superior completo com nome personalizado extenso';
  routine.sequence[0].muscleGroups = ['other'];
  const item = buildHomeTimeline(routine, [], '2026-10-05', false).find((item) => item.position === 'today')!;
  const html = renderToStaticMarkup(createElement(WorkoutDayCard, { item, starting: false, onStart: () => {} }));
  assert.match(html, /Superior completo com nome personalizado extenso/);
  assert.match(html, /dumbbell/);
  assert.doesNotMatch(html, />Outro</);
  assert.doesNotMatch(html, />Treino de hoje</);
  assert.match(html, /Iniciar treino/);
  const running = renderToStaticMarkup(createElement(WorkoutDayCard, { item: { ...item, executionStarted: true }, starting: false, onStart: () => {} }));
  assert.match(running, /Continuar treino/);
  const rest = buildHomeTimeline(routine, [], '2026-10-06', false)[2];
  const restHtml = renderToStaticMarkup(createElement(WorkoutDayCard, { item: rest, starting: false, onStart: () => {} }));
  assert.match(restHtml, /Dia de descanso/); assert.doesNotMatch(restHtml, /<button|<img/);
});

test('descanso mostra somente lua, inclusive com treino associado e datas simuladas', async () => {
  const { WorkoutDayCard } = await server.ssrLoadModule('/src/pages/home/components/WorkoutDayCard.tsx');
  for (const date of ['2026-10-07', '2026-10-10']) {
    const rest = buildHomeTimeline(mockSequencedRoutine, [], date, true).find((item) => item.position === 'today')!;
    assert.equal(rest.status, 'rest');
    for (const workout of [rest.workout, mockSequencedRoutine.sequence[0]]) {
      const html = renderToStaticMarkup(createElement(WorkoutDayCard, { item: { ...rest, workout }, starting: false, onStart: () => {} }));
      assert.match(html, /Dia de descanso/);
      assert.match(html, /class="day-card-rest-image"/);
      assert.doesNotMatch(html, /<img|day-card-image|Iniciar treino/);
    }
  }
});
