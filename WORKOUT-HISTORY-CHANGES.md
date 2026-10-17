# Etapa 7.4.2 — Histórico de treinos e pendências da Home

## Resultado

Histórico em `/historico`, acessível junto de Minha Rotina na Home. Cada card é um link completo para a mesma tela reutilizável `/historico/:entryId`. Datas mais recentes aparecem primeiro, com data curta, dia abreviado, nome personalizado, status/ícone e seta. Cards com fundo branco, borda de 2 px verde/laranja/vermelha/cinza conforme concluído/incompleto/não realizado/descanso. Não foram alteradas as cores dos cards da Home.

Os detalhes são exclusivamente de consulta. Usam nome/exercícios do snapshot, séries/repetições/cargas efetivamente registradas, cardio e avaliação final. Séries sem registro não ganham números fictícios; drafts parciais existentes são identificados como rascunhos. Não há editar, excluir, iniciar ou retomar pelo Histórico. Descanso e não realizado têm detalhes simples, sem cargas ou exercícios inventados.

O aviso e o botão de retomada de pendências antigas foram removidos da Home, inclusive seus estilos. Pendências antigas não bloqueiam o treino da data atual. O reducer permite selecionar a nova sessão de outra data sem finalizar ou excluir a antiga. Hoje continua mostrando Iniciar ao apenas preparar/visitar Resumo, Continuar após execução efetiva e conclusão sem novo início. Descanso continua sem botão.

## Arquitetura e confiabilidade

- `WorkoutSession` já guarda data, IDs, snapshot, séries, drafts, cardio e avaliação. As sessões reais e simuladas continuam nos mesmos repositories/localStorage separados da Etapa 7.3.
- O Histórico é uma projeção desses dados; não há banco, novo armazenamento de sessões ou segunda lista de sessões para o Histórico.
- Concluído exige sessão finalizada. Incompleto usa `hasExecutionStarted`, incluindo compatibilidade com progresso registrado em sessões antigas. Snapshot apenas preparado no Resumo classifica como Não realizado, nunca como Incompleto.
- Nenhuma data futura é incluída. Sessões anteriores ao início da rotina correspondente e observações anteriores a startDate são filtradas. Sessões de outra rotina anterior permanecem como evidência real do seu próprio período.
- A versão atual da rotina não basta para reconstruir, com certeza, todos os dias passados sem sessão. Não foram gerados retrospectivamente dias “não realizados” ou descansos a partir dela.
- A Home e a lista registram a programação observada na data atual da aplicação, usando **o mesmo resolver de calendário**, em `recordedDays`, campo opcional da rotina já persistida. Cada evidência guarda data, ID da rotina, modo real/simulado e descanso ou nome/ID/letra do treino observado. Esse campo não participa do agendamento.
- Cada data/modo é registrada uma única vez. Alterações futuras da rotina não sobrescrevem essa evidência; salvar um draft antigo também conserva as observações que já estavam no repository. Registros de sessões têm prioridade sobre observações da programação.
- Observações de datas simuladas ficam identificadas e separadas logicamente das reais, mesmo dentro do aggregate da rotina compartilhada. Sessões continuam isoladas fisicamente pelas chaves existentes. O Histórico consulta apenas o ambiente ativo e respeita AppClock.
- Dias sem sessão e sem programação observada confiável são omitidos, com explicação na lista. Isso evita apresentar suposições como fatos, mas significa que a lista inicial pode não conter todos os dias desde startDate.
- Sessões novas guardam `sequenceLabel` opcional na criação, para preservar Treino A/B/etc. após reordenações. Sessões antigas sem letra gravada mostram seu nome, sem deduzir uma letra pela ordem atual. Nenhum snapshot antigo foi reescrito.
- Detalhes não registram observações nem alteram sessões. A lista e a Home podem registrar a programação de hoje. Não houve limpeza, migração destrutiva ou reinicialização de localStorage.

## Arquivos criados

- `src/features/workout/history.ts`
- `src/pages/workout-history/WorkoutHistory.tsx`
- `src/pages/workout-history/WorkoutHistoryDetail.tsx`
- `src/pages/workout-history/useWorkoutHistory.ts`
- `src/pages/workout-history/history.css`
- `src/pages/workout-history/components/HistoryDayCard.tsx`
- `src/pages/workout-history/components/SessionHistoryDetails.tsx`
- `tests/workout-history.test.ts`
- `tests/history-markup.test.ts`
- Este relatório.

## Arquivos modificados

- `src/app/routes.tsx`, `routePaths.ts`: rotas do Histórico e detalhe.
- `src/pages/home/Home.tsx`, `useHomeData.ts`, `home.css`: acesso, remoção de aviso antigo e observação da programação na data/fuso ativos.
- `src/features/workout/routineIntegration.ts`: pendências de outra data não bloqueiam hoje; letra registrada na sessão nova; ontem iniciado sem séries reconhecido como parcial na timeline.
- `src/features/workout/state/workoutReducer.ts`: troca de sessão para outra data preservando a anterior.
- `src/features/workout/types.ts`: `sequenceLabel` opcional.
- `src/features/routine/types.ts`: evidências opcionais `recordedDays` e respectivo tipo.
- `src/data/repositories/contracts.ts`, `localRepositories.ts`, `storageValidation.ts`: observação pelo resolver, preservação/validação dos metadados e imutabilidade da letra histórica.
- `tests/date-simulator.test.ts`: expectativa atualizada: pendência antiga também deixa de bloquear o fluxo real.
- `README.md`, `FILES.md`: documentação.

## Testes e build

- **npm test: 91 aprovados, 0 falhas.** Seis testes novos de histórico/renderização; suíte anterior continua passando.
- **Type-check: aprovado** (`tsc --noEmit`, executado no build).
- **npm run build: aprovado.** Nenhuma dependência nova.

Cobertura nova: quatro classificações; data e ordem decrescente; futuro excluído; visita ao Resumo não incompleta; ausência de evidência histórica; descanso sem sessão fictícia; separação entre observações reais/simuladas; programação observada e snapshot preservados após editar rotina; recuperação por novos repositories; cargas/reps reais; pendência antiga preservada sem bloquear nova sessão; início atual sem duplicação; links para detalhe único; CSS com borda e fundo branco; detalhes sem controles de edição/retomada.

## Validação manual e limitações

A tentativa de computer-use foi interrompida por não conseguir confirmar a URL atual do Chrome com segurança. Não houve teste visual concluído nem screenshot desta etapa. A automação não limpou dados locais.

Conferir no Android ou em navegador a 390 px:

1. Home → Histórico → card → voltar, incluindo nomes longos e foco/toque.
2. Fundo branco dos quatro tipos de card, bordas/ícones coloridos, datas legíveis e ausência de rolagem horizontal.
3. Criar uma execução parcial, avançar a data e iniciar o treino atual sem aviso de retomada antiga; consultar ambos no Histórico.
4. F5 e fechar/reabrir na mesma origem/perfil, confirmando seleção do simulador, sessões e detalhes.
5. Concluir treino, conferir números/cardio/avaliação nos detalhes e depois editar a rotina, sem alteração do registro antigo.

Os testes automatizados verificam persistência por novas instâncias e renderização React/CSS, mas não substituem esses testes reais de navegador. Continuam as limitações locais existentes: dados por origem/perfil, sem sincronização ou backend, sem resolução de conflitos entre abas. Dias antigos não observados e sem sessão não podem ser reconstruídos de forma confiável. Sessões legadas sem registro de início nem progresso não permitem deduzir uma execução que não deixou evidência.

Etapa encerrada. Nenhuma funcionalidade adicional implementada; aguardar autorização.
