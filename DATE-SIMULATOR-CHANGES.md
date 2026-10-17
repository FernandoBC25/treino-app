# Etapa 7.2 — Simulador de Datas

## Atualização — troca de data com treino pendente

A pedido do usuário, o bloqueio por sessão em andamento descrito no relatório original abaixo foi substituído. Agora é permitido mudar data, avançar/voltar e alternar simulação mesmo com treinos pendentes. Os registros permanecem no repository da data/modo original; retornar àquela data permite retomar a mesma sessão. Não há exclusão nem finalização automática.

No ambiente simulado, `prepareRoutineStart` permite pendências de outras datas; a regra normal permanece inalterada. A troca de data remonta apenas o Context de execução, conservando o repository simulado. Os horários dos registros utilizam explicitamente a data da sessão, inclusive se uma rota antiga for reaberta. O bloqueio temporário permanece somente enquanto uma nova sessão está sendo criada, para evitar uma corrida entre criação e troca de data.

Validação atual: **70 testes passaram**, type-check e build aprovados; controles DEV ausentes do JavaScript de produção. No navegador: treino B em 06/10 pendente com 25 kg/10 reps → descanso 07/10 → novo treino C pendente em 08/10 → retorno a B preservando ID/valores. Também foi possível desativar a simulação e reativá-la mantendo B pendente. Nenhum reset utilizado.

Arquivos alterados nesta correção: `src/app/providers.tsx`, `src/app/clock/AppClock.tsx`, `src/app/clock/simulation.ts`, `src/features/workout/state/WorkoutProvider.tsx`, `src/features/workout/routineIntegration.ts`, `src/pages/home/useHomeData.ts`, `src/pages/home/components/DateSimulator.tsx`, os hooks de exercício/cardio/avaliação, `tests/date-simulator.test.ts`, `README.md` e este relatório. Evidência: `date-simulator-pending.jpg`.

## Registro da implementação original

Implementado exclusivamente para desenvolvimento, mantendo o layout principal e o resolver de calendário existente. Nenhuma dependência foi instalada.

## Como usar

1. Na pasta do aplicativo, execute `npm run dev` e abra a URL do terminal (neste teste, http://127.0.0.1:5173/).
2. Na Home, abaixo de Minha rotina, abra **Simulador de datas (desenvolvimento)**.
3. Escolha **Data simulada** e marque **Ativar simulação**. A faixa verde informa que a data é fictícia e que as sessões são isoladas.
4. **Dia anterior** e **Próximo dia** percorrem datas civis e também ativam a simulação. **Voltar para hoje** desativa a simulação e seleciona a data real no fuso do usuário. Desmarcar Ativar simulação também volta ao relógio real, mantendo a seleção para reutilização.
5. Iniciar/retomar, executar e finalizar seguem o fluxo já existente. Enquanto houver sessão em andamento, data e modo ficam bloqueados; finalize o treino antes de trocar. Nenhuma tela de cancelamento foi adicionada.

O painel pode recolher ao trocar de modo ou navegar, mas o provider conserva a seleção. Os resultados simulados permanecem ao avançar, voltar, desativar e reativar durante a mesma execução da aplicação. Não há persistência em localStorage: recarregar reinicia o ambiente em memória, conforme a arquitetura atual.

## Organização e isolamento

- `AppClockProvider` centraliza data civil e instante de registro. Em produção, só DeviceClock é utilizado, com relógio real, atualização a cada minuto e ao recuperar foco/visibilidade.
- Em DEV, DevelopmentClock mantém ativação/data selecionada. `useToday` delega ao relógio, tanto na Home quanto na prévia de Minha rotina.
- A Home passa `clock.now(user.timeZone)` explicitamente para `prepareRoutineStart`. Portanto scheduledDate e startedAt correspondem à simulação, nunca ao valor padrão real da função. Registros de exercício, cardio e finalização também passam pelo relógio.
- A conversão simulada representa meio-dia na data civil do fuso do usuário, incluindo fusos extremos e mudanças de horário de verão. Trata-se de um horário sintético para testes, não da hora efetiva da execução. Não há chamada para modificar o relógio do sistema operacional.
- `createSimulationRepositories` conserva usuário/configuração da rotina, mas substitui **somente sessions** por outro repository em memória. Sessões reais não são copiadas para os testes e sessões simuladas não são gravadas no repository real. Os IDs das rotas são consultados exclusivamente no armazenamento do modo ativo.
- A troca de modo remonta o Context de treino para evitar mistura de dados em memória, preservando os dois repositories. Trocar apenas a data conserva o Context e todas as sessões de teste.
- WorkoutProvider sinaliza sessão em andamento ao relógio; a Home bloqueia a troca também durante a criação assíncrona. `changeSimulation` valida a data e rejeita mudanças enquanto bloqueado. A proteção cobre seletor, navegação diária, ativação, desativação e Voltar para hoje.
- Alterar a simulação não grava a rotina, não altera startDate, não remove sessões e não muda o cálculo A/B/C/D. Edições explícitas de Minha rotina continuam sendo configurações compartilhadas, como antes; o simulador apenas escolhe a data consultada.
- O reset DEV da etapa anterior permanece separado e opera no repository do modo ativo. Nenhum reset foi usado para validar esta etapa.
- `import.meta.env.DEV` controla provider simulado, repository isolado e painel. A implementação de conversão e os controles são eliminados do JavaScript de produção.

## Arquivos

Criados:

- `src/app/clock/AppClock.tsx`
- `src/app/clock/simulation.ts`
- `src/data/repositories/simulationRepositories.ts`
- `src/pages/home/components/DateSimulator.tsx`
- `tests/date-simulator.test.ts`
- `DATE-SIMULATOR-CHANGES.md`
- `date-simulator.jpg` (evidência visual)

Modificados:

- `src/app/providers.tsx`
- `src/features/routine/hooks/useToday.ts`
- `src/features/routine/useRoutineDraft.ts`
- `src/features/workout/state/WorkoutProvider.tsx`
- `src/pages/home/Home.tsx`
- `src/pages/home/useHomeData.ts`
- `src/pages/home/home.css`
- `src/pages/exercise-session/useExerciseExecution.ts`
- `src/pages/cardio/useCardioSession.ts`
- `src/pages/workout-review/useWorkoutReview.ts`
- `README.md`
- `FILES.md`

## Validação

`npm test`: **69 testes aprovados, 0 falhas**, incluindo quatro novos testes que cobrem programação, fusos, bloqueio e isolamento com sessão real preservada. `npm run type-check`: aprovado. `npm run build`: aprovado, incluindo nova execução de type-check.

| Teste obrigatório | Resultado verificado |
| --- | --- |
| Segunda → terça | 05/10/2026 A → 06/10 B, no navegador e nos testes |
| Dia de descanso | 07/10 descanso, sem início; próximo 08/10 C |
| Domingo → segunda | 11/10 A → 12/10 B, sem reiniciar sequência |
| Não realizado | A de segunda não realizado; terça continua B |
| Conclusão simulada | B iniciado em 06/10; Resumo mostrou 06/10; exercícios e Agora não finalizaram; Home concluída |
| Avançar e voltar | 07/10 mostrou B anterior concluído; voltar a 06/10 preservou conclusão |
| Desativar | Voltar para hoje mostrou 12/10 real; reativar em 06/10 conservou resultado isolado |
| Produção | Busca nos JS compilados não encontrou painel, indicador, simulation-date, mensagem de bloqueio nem código de conversão simulada |

Também conferidos no navegador: data mantida ao navegar Home → Resumo → Home → execução; campos e botões do simulador desabilitados durante sessão; painel sem overflow horizontal nos viewports 360, 390 e 430 px. O seletor usa evento input para atualizar imediatamente a data civil escolhida.

Não foi criado segundo resolver, nova funcionalidade de academia, Histórico, Perfil, Estatísticas ou backend. Etapa 7.2 encerrada; aguardar autorização.
