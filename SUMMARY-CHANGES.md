# Tela 2 — Resumo do treino

## Criados

- `src/pages/workout-summary/WorkoutSummary.tsx`
- `src/pages/workout-summary/useWorkoutSummary.ts`
- `src/pages/workout-summary/summary.css`
- `src/pages/workout-summary/components/SummaryHeader.tsx`
- `src/pages/workout-summary/components/WorkoutSection.tsx`
- `src/pages/workout-summary/components/ExerciseSummaryCard.tsx`
- `src/pages/workout-summary/components/CardioSummaryCard.tsx`
- `src/features/workout/summary.ts`
- `src/features/workout/prepareStart.ts`
- `src/features/routine/hooks/useToday.ts`
- `tests/summary.test.ts`
- `src/assets/exercise-bench-press.png`
- `src/assets/exercise-incline-press.png`
- `src/assets/exercise-chest-fly.png`
- `src/assets/exercise-triceps-dips.png`
- `src/assets/exercise-triceps-pushdown.png`
- `src/assets/exercise-triceps-extension.png`
- `src/assets/EXERCISE-ASSETS.md`
- `SUMMARY-CHANGES.md`

## Modificados

- `src/app/routes.tsx`: Resumo implementado; demais rotas de execução vazias.
- `src/components/ui/Icon.tsx`: voltar, calendário e cardio.
- `src/features/routine/types.ts`: imagem no catálogo e grupo opcional na prescrição.
- `src/features/workout/state/workoutReducer.ts`: restauração da sessão existente.
- `src/data/mocks/exercises.ts`: imagens por exercício e catálogo do exemplo visual.
- `src/data/mocks/routine.ts`: seis exercícios e Esteira de 30 minutos no treino A;
  exercício de pernas usa Leg press para corresponder à imagem disponível.
- `README.md`, `FILES.md`: documentação.

Não há novos pacotes ou alterações no backend. Dados e sessões continuam em memória.

## Regras e decisões

Grupos vêm da prescrição ou grupo principal do exercício. A ordem de `WorkoutTemplate.exercises`
é preservada com blocos consecutivos; títulos podem repetir caso a configuração intercale grupos.
Não há agrupamento fixo por Peito ou Tríceps e cada exercício composto aparece apenas uma vez.

Cardio é opcional. Séries e faixas são formatadas a partir dos dados. Antes de iniciar,
nenhuma sessão é criada. O CTA valida a ocorrência atual, guarda snapshot, salva em memória,
atualiza o Context e navega para o primeiro exercício. Uma sessão iniciada é reutilizada.

O exemplo Peito + Tríceps está em `/treinos/workout-a`. Se não for seu dia, a consulta é
permitida e o início fica bloqueado. O teste do CTA deve usar o treino atual da Home.

As ilustrações foram geradas com imagegen e associadas ao catálogo; equipamentos já
existentes foram reaproveitados nos demais exercícios. Não há imagens externas em runtime.

## Validação

Build inclui type-check. `npm test` cobre grupos e ordem, metas fixas/faixas, snapshot,
primeiro exercício, cardio opcional, descanso, data no fuso, duplicação e conflitos de sessão.
Build e type-check aprovados; 14 testes passaram. Layout conferido em 360, 390 e 430px,
sem overflow horizontal, com imagens carregadas e sem erros de console.
Verificação no navegador: Home → Resumo, voltar à Home, iniciar sessão → rota do primeiro
exercício, repetir início sem duplicar sessão, exemplo com e sem cardio, imagens e layout mobile.

Somente Tela 2 implementada nesta etapa. Próxima etapa depende da avaliação e autorização.
