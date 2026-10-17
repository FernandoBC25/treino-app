# Tela 4 — Cardio

Somente Cardio foi implementado. Avaliação continua com element={null}. Nenhuma dependência nova.

## Arquivos criados
- src/pages/cardio/Cardio.tsx
- src/pages/cardio/useCardioSession.ts
- src/pages/cardio/cardio.css
- src/pages/cardio/components/CardioHeader.tsx
- src/pages/cardio/components/CardioPlan.tsx
- src/pages/cardio/components/CardioField.tsx
- src/features/workout/cardio.ts
- src/features/workout/flow.ts
- src/assets/cardio-treadmill.png
- src/assets/CARDIO-ASSET.md
- tests/cardio.test.ts
- CARDIO-CHANGES.md

## Arquivos modificados
- src/features/routine/types.ts: CardioPrescription com targetSpeedKmh e image opcionais.
- src/features/workout/types.ts: resultado com speedKmh/inclinePercent e CardioDraft na sessão.
- src/features/workout/state/workoutReducer.ts: edição central, validação, conclusão/pulo sem encerrar sessão.
- src/features/workout/execution.ts: decisão após exercícios centralizada.
- src/pages/workout-summary/useWorkoutSummary.ts: retomada respeita cardio já resolvido.
- src/data/mocks/routine.ts: imagem local de esteira no exemplo.
- src/components/ui/Icon.tsx: clock, speed e incline.
- src/app/routes.tsx: rota Cardio integrada.
- README.md e FILES.md.

## Componentes e dados
Cardio compõe CardioHeader (progresso real), CardioPlan (atividade/imagem/meta do snapshot)
e CardioField (label/input/unidade acessíveis). useCardioSession carrega a mesma sessão pelos
repositories e coordena o reducer e a navegação.

Planejado: session.prescription.cardio contém activity, targetMinutes, targetSpeedKmh opcional
e image opcional. Realizado: session.cardio com status completed contém activity, minutes,
completedAt e speedKmh/inclinePercent opcionais. Não depende de Esteira ou Peito + Tríceps.
A meta de 30 minutos é somente exemplo e não preenche o tempo realizado automaticamente.

Os campos começam vazios, evitando inventar resultados. CardioDraft armazena texto na sessão
a cada alteração, preservando vírgula, ponto e preenchimento parcial. collectCardioResult
valida tempo positivo e opcionais não negativos; aceita ponto/vírgula. Opcionais vazios ficam
ausentes no resultado. Editar depois de concluir/pular reabre cardio como pending.

Concluir cardio registra completed, atualiza progresso e navega para /sessoes/:sessionId/avaliacao.
Não realizar hoje registra apenas skipped, sem minutes nem velocidade/inclinação no resultado;
rascunho continua disponível para edição. Ambas resolvem a etapa (100% após todos os exercícios)
mas session.status continua in_progress e review continua null. Finalização exige avaliação.

Context e repository em memória preservam dados ao navegar entre as telas. Recarregar a página
reinicia os mocks/sessões: esta etapa não adiciona persistência em disco ou backend.

postExercisesStep centraliza o destino: cardio planejado pendente -> Cardio; sem cardio ou já
resolvido -> Avaliação. nextExerciseStep e a retomada pelo Resumo usam essa decisão. Acesso direto
a Cardio de sessão sem prescrição redireciona para Avaliação, sem exibir formulário.

## Validação
Build e type-check passaram. 23 testes passaram: cinco novos cobrem resultado diferente da meta,
opcionais, decimais/erros, rascunho preservado, pulo sem tempo, progresso e fluxo sem cardio.
QA visual em 360/390/430px confirmou imagem carregada, sem overflow horizontal, botões 44/50px,
registro de 20 minutos preservado ao voltar ao último exercício e avanço para Avaliação por
conclusão/pulo. Não há cronômetro ou novas funcionalidades.

## Testar
Na pasta outputs/treino-app: npm run dev. Home -> Resumo -> Iniciar treino ->
Concluir e avançar nos exercícios -> Cardio (se previsto). Preencha 20 minutos, volte, avance
e confirme a retenção. Concluir com opcionais vazios deve funcionar; sem tempo mostra validação.
Não realizar hoje funciona sem preencher tempo e abre a rota vazia de Avaliação.

Hoje (04/10/2026) é descanso no mock real. Para repetir o exemplo sem mudar sua política por data:
npm run dev -- --config ../../work/execution-qa/vite.config.ts
Abra http://127.0.0.1:5174/. A fixture temporária, fora do build, configura apenas seu repository
de teste com Peito + Tríceps para hoje. /?case=no-cardio usa Pernas e testa último exercício ->
Avaliação. As séries podem ficar vazias conforme a regra já aprovada da Tela 3.

Próximo passo: aguardar avaliação da Tela 4 e autorização para implementar a Tela 5.

