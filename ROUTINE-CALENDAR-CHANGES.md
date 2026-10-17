# Etapa 5 — Dias de treino e sequência no calendário

## 1. Arquivos criados

- `src/features/routine/schedulePreview.ts`: enumera datas e consulta o resolver oficial para cada uma.
- `src/pages/routine-overview/components/RoutineSchedulePreview.tsx`: prévia compacta de três datas.
- `tests/routine-preview.test.ts`: seis testes adicionais de prévia, dias, sequência, datas e snapshots.
- Este relatório.

## 2. Arquivos modificados

- `src/features/routine/schedule.ts`: nenhum dia ativo retorna `incompleteRoutine` explicitamente.
- `src/features/routine/useRoutineDraft.ts`: prévia da rotina em edição e feedback de configuração incompleta ao salvar.
- `src/pages/routine-overview/RoutineOverview.tsx`: prévia e aviso de ausência de dias ativos.
- `src/pages/routine-overview/routine.css`: estilos compactos da prévia e do aviso.
- `tests/routine-schedule.test.ts`: atualiza expectativa para rotina sem dias ativos.
- `README.md` e `FILES.md`: documentação.

Os toggles de `RoutineWeekdays` e `toggleRoutineDay` já eram funcionais e foram reutilizados. Nenhuma dependência instalada; nenhuma tela original do fluxo de execução foi modificada.

## 3–5. Dias, toggles e salvamento

Cada dia permanece em `routine.days` com ID estável, `weekday` (0–6) e `kind: 'workout' | 'rest'`. Não há vínculo de dia a ID de treino. Toggles alternam apenas `kind`, conservando sequência e `startDate`.

Estados mantêm check/verde e traço/cinza, com `aria-pressed`, na ordem SEG–DOM. Qualquer combinação é aceita, incluindo um, três ou sete dias. Os seletores continuam compactos.

Salvar rotina grava o agregado pelo repository existente: sequência, dias, data inicial e demais dados. Há feedback sem reload. Configurações sem dias ativos podem ser gravadas como **incompletas**, para preservar o fluxo de rascunho das Etapas 3–4. Elas mostram “Selecione pelo menos um dia de treino”, não programam treino executável e não recebem dias automaticamente. Sequência vazia também permanece configuração incompleta.

Persistência continua em memória: dados salvos sobrevivem à navegação, mas recarregar a página restaura os mocks.

## 6. StartDate

Foi mantida a decisão equivalente já existente: ao criar uma nova rotina, `createRoutineDraft` recebe a data local atual do usuário, calculada por `todayInTimeZone(owner.timeZone)`. Essa data é gravada no primeiro salvamento e permanece inalterada nos seguintes. Se o rascunho for criado num dia e salvo em outro, conserva a data de criação — não há reset silencioso nem seletor manual.

Editar dias, ordem, treino, exercícios ou cardio não redefine a data inicial. Não foi criado outro modelo/estado de calendário para estabelecer uma nova referência.

## 7–10. Resolver, descanso, semanas e treino perdido

`getScheduledWorkoutForDate` permanece o único ponto de decisão. Conta dias ativos anteriores à data consultada desde `startDate`, aplica módulo pelo tamanho da sequência e resolve o template naquela posição. Letras são derivadas da posição.

Dia desativado retorna `restDay` em uma rotina configurada e não consome sequência. Antes do início, retorna `notStarted`. Ausência de rotina retorna `noRoutine`; ausência de treinos ou dias ativos retorna `incompleteRoutine`. Estruturas inválidas continuam sendo rejeitadas pela validação, sem substituir todos os estados por null.

A semana não reinicia a contagem. O ciclo retorna ao primeiro depois do último. O resolver não recebe sessões/conclusões; treino não realizado não pausa a programação. Não foi adicionada uma estratégia por conclusão.

## 11–12. Ordem e tamanho da sequência

Reordenar preserva IDs e usa o array atualizado. Adicionar/remover altera o divisor do módulo automaticamente; não há condições especiais para A/B/C/D. A configuração vigente recalcula a programação desde a mesma `startDate`, inclusive após alteração de dias. Isso pode alterar o índice atual/futuro, mas nunca reescreve snapshots de sessões anteriores.

## 13. Prévia real

“Próximos treinos” mostra Hoje, Amanhã e o próximo dia, com data e treino/letra/nome ou estado correspondente. `getRoutinePreview` somente enumera datas; chama `getScheduledWorkoutForDate` para todas elas. O componente apenas apresenta resultados e formata datas, sem segunda implementação da progressão.

A prévia acompanha os ajustes ainda não salvos da visão geral; texto explicita esse comportamento. Não há agenda mensal nem nova tela de calendário.

## 14. Datas e fuso

Hoje é obtido no fuso do usuário, nunca por corte da data UTC atual. Os cálculos existentes usam datas civis YYYY-MM-DD representadas em **meio-dia UTC**, com parsing validado e aritmética `setUTCDate`. A diferença em milissegundos do resolver ocorre entre essas representações UTC normalizadas; não entre horários locais que variam com DST. Formatação dos dias da prévia também usa UTC para não deslocar a data civil.

## 15–17. Validação

- `npm test`: **57 testes passaram**, zero falhas.
- `npm run build`: **type-check `tsc --noEmit` aprovado e build Vite aprovado**.
- Cenário oficial completo de duas semanas confirmado: A/B/descanso/C/D/descanso/A, seguido de B/C/descanso/D/A/descanso/B.
- Suíte cobre sequências de 2/3/5/27 treinos, segunda única, todos os dias ativos, dias alternados, mês/ano/bissexto/DST, antes do início, nenhum dia ativo, adição/remoção/reordenação, treino perdido e mudança para descanso.
- Repository testado para conservação de dias e `startDate`; sessão inteira comparada antes/depois de alterar e salvar dias.
- Navegador: ativar quarta/desativar domingo atualiza a prévia; salvar e voltar mantém toggles; todos desativados exibem configuração incompleta e feedback apropriado; segunda única mostra descanso nos demais; reordenar troca templates na prévia e mantém letras por posição.
- 360/390/430 px verificados sem overflow horizontal. Console sem erros na verificação final. Etapas anteriores continuam cobertas pelos testes existentes.

## 18. Problemas e limites

Sem falhas de build/type-check/testes. A ferramenta do navegador não conseguiu capturar imagem nesta etapa, embora leitura da interface e interações funcionassem; por isso não há screenshot novo no relatório.

Datas da prévia são calculadas no render atual; uma página deixada aberta sem interação durante a virada do dia requer atualização/reabertura para renovar Hoje. Não foi acrescentado um serviço de relógio ao aplicativo.

Prévia local em `http://127.0.0.1:5174/rotina`. Para iniciar: `npm run dev -- --host 127.0.0.1` na pasta `outputs/treino-app` e usar a porta indicada pelo Vite.

Etapa 6 não iniciada. A nova rotina não foi conectada à Home e o fluxo Home → Resumo → Execução → Cardio → Avaliação permanece com a integração anterior.
