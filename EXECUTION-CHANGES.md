# Tela 3 — Exercício em execução

## Arquivos criados

- `src/features/workout/execution.ts`
- `src/pages/exercise-session/ExerciseSession.tsx`
- `src/pages/exercise-session/useExerciseExecution.ts`
- `src/pages/exercise-session/execution.css`
- `src/pages/exercise-session/components/ExecutionHeader.tsx`
- `src/pages/exercise-session/components/ExerciseDemonstration.tsx`
- `src/pages/exercise-session/components/SetsPanel.tsx`
- `src/pages/exercise-session/components/SetEntryRow.tsx`
- `tests/execution.test.ts`
- `EXECUTION-CHANGES.md`

## Arquivos modificados

- `src/app/routes.tsx`: ligação da Tela 3; Cardio e Avaliação continuam vazios.
- `src/components/ui/Icon.tsx`: orientação e avanço.
- `src/features/routine/types.ts`: instruções no catálogo.
- `src/features/routine/sequence.ts`: drafts parciais contam como execução parcial.
- `src/features/workout/types.ts`: drafts textuais por série.
- `src/features/workout/state/workoutReducer.ts`: edição e conclusão explícita de exercício.
- `src/features/workout/state/selectors.ts`: progresso por exercícios/etapas concluídos.
- `src/features/workout/state/WorkoutProvider.tsx`: sincronização serial com repository.
- `src/data/mocks/exercises.ts`: orientações por exercício.
- `src/data/mocks/history.ts`: execuções dos últimos sete dias e cargas decimais.
- `src/pages/workout-summary/useWorkoutSummary.ts`: continuidade após todos os exercícios.
- `tests/workout.test.ts`: conclusão explícita em vez de auto-conclusão.
- `README.md`, `FILES.md`: documentação.

Nenhum pacote ou imagem nova. Demonstrações reutilizam o catálogo.

## Estado, navegação e validação

Drafts guardam texto imediatamente na sessão, inclusive `42,5` e campos incompletos.
Pares válidos também atualizam registros numéricos, sem marcar conclusão automaticamente.
Um par em branco representa série não realizada. Pares incompletos ou valores inválidos
precisam ser corrigidos ou limpos. Rep aceita inteiros não negativos, independentemente da meta.
Conclusão explícita consolida séries, marca exercício e segue pela ordem do snapshot.

Progresso = exercícios concluídos + cardio resolvido, dividido por exercícios + cardio previsto.
Não há percentual independente. Avaliação pertence ao fechamento e fica fora desse cálculo.
Voltar não cancela a sessão nem limpa seus dados; é possível rever o exercício anterior.
O último exercício segue para Cardio ou Avaliação; nenhuma dessas telas foi implementada.

Último usa o ID do catálogo em sessões anteriores do usuário, permitindo reconhecer o mesmo
exercício em prescrições diferentes. A referência é somente leitura. Os drafts e registros
continuam na sessão ao navegar; repository em memória recebe cópias numa fila serial.

## Validação e testes

Build e type-check passaram; 18 testes passaram. Browser QA em 360, 390 e 430px,
sem overflow horizontal, inputs com 42px de altura, imagens carregadas e sem erros de console.
Testados: abertura automática, carga decimal, par incompleto, retorno ao Resumo, exercício
anterior, repetições abaixo/acima da meta, séries vazias, progresso de 14% após o primeiro
exercício, ordem dos seis exercícios e destinos finais com e sem cardio.

O calendário real ficou intacto. Como 04/10/2026 é descanso no mock, os testes do fluxo
usaram fixture temporária em `work/execution-qa`. Ela importa componentes/repositories
existentes e ajusta apenas o dia de teste; não participa do build entregue.
Sua execução está no README. `outputs/exercise-preview.jpg` foi capturada no QA.

Persistência apenas em memória: preservada na navegação, reiniciada ao recarregar a página.
Não avançar para Tela 4 sem autorização.
