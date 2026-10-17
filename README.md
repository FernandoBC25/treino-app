# Treino pessoal — base estrutural

## Detalhes do Histórico — Etapa 7.4.3

Card principal com avaliação existente, exercícios com faixa verde/tabelas compactas,
painel de cardio com métricas registradas e comentário opcional. Alteração somente visual,
com estilos restritos aos detalhes. 95 testes, type-check e build aprovados; conferência
visual/390 px e F5 pendente por interrupção de computer-use.
Relatório: [HISTORY-DETAIL-VISUAL-CHANGES.md](HISTORY-DETAIL-VISUAL-CHANGES.md).

## Histórico — Etapa 7.4.2

Histórico em `/historico`, junto de Minha Rotina na Home, com detalhe único de consulta.
Usa sessões persistidas e programação observada com evidência, sem reconstruir dias antigos
por suposição. Pendências antigas permanecem salvas, sem aviso na Home nem bloqueio do treino
atual. 91 testes, type-check e build aprovados. Verificação visual/Android pendente por
interrupção de computer-use. Relatório: [WORKOUT-HISTORY-CHANGES.md](WORKOUT-HISTORY-CHANGES.md).

## Home atual — Etapa 7.4.1

Timeline inicial com ontem/hoje/amanhã; botão circular expande para cinco dias, incluindo
descansos. Cards simplificados, Minha Rotina no topo e distinção persistida entre snapshot
preparado (Iniciar treino) e execução iniciada (Continuar treino). Esta revisão substitui
a prévia anterior de quatro dias. 85 testes, type-check e build aprovados.
Inspeção visual/manual do navegador pendente por interrupção de computer-use.
Detalhes: [HOME-REVIEW-CHANGES.md](HOME-REVIEW-CHANGES.md).

## Estado atual — persistência (Etapa 7.3)

Rotinas/templates e sessões usam localStorage versionado. Execução salva imediatamente,
incluindo drafts de séries/cardio/avaliação. Home permite retomar pendências de datas anteriores
com data explícita. Sessões simuladas e seleção de data também persistem, isoladas das reais.
Use a mesma URL/porta e perfil de navegador para recuperar os dados. As descrições históricas
de armazenamento em memória nas etapas abaixo foram substituídas por esta implementação.
79 testes, type-check e build aprovados. Verificação manual de F5/reabertura ficou pendente
por interrupção da ferramenta de navegador. Relatório: [PERSISTENCE-CHANGES.md](PERSISTENCE-CHANGES.md).

A Home agora apresenta hoje e os próximos três dias consecutivos, incluindo descansos,
com próximo treino efetivo separado. Usa o mesmo resolver e a data do simulador.
73 testes, type-check e build aprovados. Detalhes: [HOME-CALENDAR-PREVIEW-CHANGES.md](HOME-CALENDAR-PREVIEW-CHANGES.md).

Etapa 7.2: na Home de desenvolvimento, abra **Simulador de datas (desenvolvimento)**,
selecione uma data e ative a simulação. Dia anterior/Próximo dia percorrem o calendário;
Voltar para hoje desativa. Sessões simuladas ficam em memória separadas das reais.
Troca de data/modo é permitida com treinos pendentes; volte à data original para retomá-los. Seleção e resultados permanecem
na navegação; recarregar reinicia o ambiente em memória. Ausente em produção.
70 testes, type-check e build aprovados. Detalhes: [DATE-SIMULATOR-CHANGES.md](DATE-SIMULATOR-CHANGES.md).

React + TypeScript + Vite, somente front-end. Home, Resumo, Exercício, Cardio e Avaliação implementados.

## Executar

Requer Node.js 22.18+ ou 24+ (testes usam suporte nativo a TypeScript).

```powershell
npm install
npm run dev
```

Abra a URL mostrada no terminal (normalmente http://localhost:5173).

```powershell
npm run type-check
npm run build
npm test
```

## Organização

- `src/app`: composição de providers, caminhos de rotas e ligação da Home.
- `src/pages/home`: Home, hook de consulta, CSS e componentes do caminho.
- `src/pages/workout-summary`: Resumo do snapshot de sessão, CSS e mini-cards.
- `src/pages/exercise-session`: demonstração, registros de séries e navegação.
- `src/pages/cardio`: meta do snapshot, registro realizado e navegação para Avaliação.
- `src/pages/workout-review`: nota opcional, comentário e finalização da sessão.
- Demais pastas em `src/pages`: reservadas, sem implementação.
- `src/components/ui`: ícones reutilizáveis.
- `src/assets`: imagens locais de equipamentos, definidas pelos mocks.
- `src/styles`: tokens provisórios de cor, espaçamento, tipografia e estilos globais mobile-first.
- `src/features/routine`: modelos configuráveis e política de disponibilidade por data.
- `src/features/workout`: modelos de execução, criação de sessão, reducer, Context, hook e seletores.
- `src/data/mocks`: usuário, catálogo, rotina semanal, prescrições e histórico fictício.
- `src/data/repositories`: contratos assíncronos, implementação em memória e injeção via Context.
- `src/utils/date.ts`: validação de data civil e cálculo do dia no fuso do usuário.
- `tests`: regras de calendário, descanso, snapshot, progresso e conclusão.

## Decisões de domínio

`RoutineDay` é uma união discriminada: descanso não possui referência a treino ou exercícios.
Dias usam 0 = domingo até 6 = sábado. A rotina mockada contém sete dias, mas seus nomes,
treinos e grupos musculares não são usados como regras. A ordem dos exercícios vem do array.
Cada prescrição tem seu próprio ID, permitindo repetir um exercício no mesmo treino.

Uma sessão é vinculada à rotina, ao dia e à data da ocorrência. Guarda uma cópia da
prescrição para preservar o histórico após futuras edições. Cargas usam kg; cardio usa minutos.
A avaliação de 1 a 5 é provisória e poderá ser ajustada quando o protótipo dessa tela for trabalhado.

`getDayAvailability` centraliza a política inicial: futuro bloqueado; hoje disponível;
passado não concluído expirado; descanso nunca inicia sessão. Concluir segunda não
libera terça na segunda. `selectDayAvailability` consulta conclusão da mesma ocorrência,
e `createSession` aplica a política antes de criar uma sessão. Datas civis são YYYY-MM-DD;
o chamador deve obter `today` por `todayInTimeZone(user.timeZone)`, evitando converter
o calendário por UTC. Os parâmetros explícitos permitem testes e evolução da política.

O reducer impede duas sessões ativas e duplicação da mesma ocorrência no estado.
Séries realizadas podem ser atualizadas sem duplicar registros. Progresso deriva dos exercícios
concluídos e do cardio previsto. A conclusão da sessão exige exercícios concluídos, cardio
resolvido e avaliação. A Tela 3 seleciona o próximo exercício pela ordem do snapshot.

## Dados e estado

As telas futuras devem acessar dados por `useRepositories`, sem importar mocks.
`AppProviders` é o ponto de troca da implementação local por uma futura API.
Os repositórios retornam cópias para impedir mutação acidental dos mocks.

`useWorkout` expõe o estado da sessão e dispatch. O Context inicia vazio, sem iniciar
treinos nem carregar histórico automaticamente. Os repositórios disponibilizam o histórico
mockado separadamente. O Resumo consulta sessões e salva o início no repository; a Home
combina histórico e estado atual. O Provider sincroniza as mudanças com o repository em
memória numa fila para preservar a ordem das gravações. O reducer é puro.

Dados e estado permanecem em memória e são reiniciados ao recarregar. Não há banco,
backend, autenticação real, armazenamento persistente ou telas de edição de rotina.
`BrowserRouter` reserva as URLs; uma hospedagem futura deverá servir `index.html`
como fallback dessas rotas. Nenhuma publicação foi realizada.

## Home

A Home mostra três ocorrências da rotina: anterior, hoje e próxima, incluindo dias de
descanso. `buildRoutineSequence` recebe rotina, treinos, histórico e data civil e calcula
os estados sem depender de nomes ou grupos musculares fixos. O componente `RoutinePath`
aceita uma lista, permitindo ampliar o caminho futuramente sem refazer os cards.

O passado é concluído se existe sessão concluída, parcial se houve alguma série ou cardio
registrado sem conclusão, e não realizado se não houve execução. No mock, os treinos dos
últimos sete dias são concluídos; o histórico é relativo à data de carregamento.
Descanso não apresenta botão nem cria sessão. O treino de hoje concluído também perde o botão.

A data vem do fuso do usuário e é atualizada a cada minuto e ao voltar à aba. A disponibilidade
usa a política central de `availability.ts`: nenhuma conclusão libera uma data futura.
O mock semanal foi ajustado para incluir imagens de halter, remada e leg press; domingo é descanso.
`WorkoutTemplate.image` contém `src` e `alt`, sem mapeamento de nome de treino no JSX.

`HomeHeader`, `RoutinePath` e `WorkoutDayCard` compõem a tela. Perfil e notificações são
apenas visuais e estão marcados como indisponíveis. Não há contador fictício de notificações.
Não há quantidade de exercícios, estatísticas ou menu inferior.

O link Iniciar treino da Home aponta para `/treinos/:workoutId`, sem criar sessão.
A criação da sessão é feita exclusivamente pelo CTA no final do Resumo.

O layout mobile tem limite de 460px e fica centralizado em telas maiores. Verificação visual
e de ausência de overflow realizada em 360, 390 e 430px; navegação também verificada.

## Resumo do treino

O Resumo carrega o `WorkoutTemplate` por `workoutId`, o catálogo e a rotina por repositories.
Não existe cópia exclusiva de treino para essa página. O mock Peito + Tríceps foi ampliado
para seis exercícios como na referência e Esteira de 30 minutos. Cada exercício tem imagem
local no catálogo; séries e metas de repetição pertencem à prescrição.

`buildExerciseGroups` resolve o catálogo e agrupa blocos consecutivos pelo campo opcional
`WorkoutExercise.muscleGroup`, ou pelo primeiro grupo do catálogo. Exercícios compostos
aparecem uma vez. A ordem do array da prescrição nunca é alterada: se o usuário intercalar
grupos, o título do grupo se repete em outro bloco. Isso preserva a sequência configurada.

Os títulos ficam fora dos cards. Cardio só aparece quando `workout.cardio` existe.
Não há inputs, cargas, contadores de conclusão, checkboxes, progresso, cronômetros ou menu inferior.
Os mini-cards recebem status de execução para evolução futura, sem controles de conclusão.

`prepareWorkoutStart` revalida a data no fuso do usuário no clique, consulta a rotina,
recusa descanso, treino de outro dia, treino concluído e conflito com outra sessão ativa.
Cria snapshot via `createSession`, salva no repository em memória e usa `start` no reducer.
Uma sessão correspondente já iniciada é reutilizada; `restore-session` permite carregá-la
do repository no Context. O treino passa a usar seu snapshot, sem trocar pela prescrição editada.
O primeiro exercício usa o ID da prescrição, e a navegação segue para
`/sessoes/:sessionId/exercicios/:exerciseId`. Essa rota abre a Tela 3.

Antes de iniciar, apenas consultar o Resumo não cria sessões. O botão Voltar retorna à Home.
Acesso direto a um treino de outro dia permite consultá-lo, mas impede início e mostra
Treino planejado. Em 03/10/2026, sábado, o mock atual é Pernas; Peito + Tríceps pode ser
visualizado em `/treinos/workout-a`, mas inicia apenas em seus dias configurados.

Para testar: `npm run dev` → Home → Iniciar treino → Resumo → Iniciar treino. Use Voltar
do exercício para voltar ao Resumo. Não há persistência entre recarregamentos.
Nenhuma dependência nova. Consulte `SUMMARY-CHANGES.md` para o inventário desta etapa.

## Exercício em execução

A Tela 3 usa a sessão existente e o ID da prescrição na rota. Metas, séries e ordem vêm do
snapshot; nome, imagem e instruções vêm do catálogo. A abertura já disponibiliza kg e Rep.
Os drafts textuais vivem na sessão, inclusive vírgula decimal e campos incompletos.
Pares válidos atualizam registros numéricos; a conclusão é sempre explícita pelo botão.

Séries com ambos os campos vazios são aceitas como não realizadas. Rep aceita inteiros não
negativos, fora da meta se necessário; kg aceita decimal com ponto ou vírgula. Pares incompletos
ou valores inválidos pedem correção discreta ou limpeza dos dois campos, sem apagar o draft.
Voltar ao Resumo ou ao anterior preserva os dados. Editar exercício concluído o reabre.

Progresso = exercícios concluídos + cardio resolvido, dividido por exercícios + cardio previsto.
Avaliação não entra no denominador. Histórico vem das sessões anteriores do usuário pelo ID
do catálogo, excluindo a própria sessão e registros posteriores. Sem referência: Sem histórico.
Depois do último exercício, segue para Cardio se previsto e pendente, ou Avaliação.
Não há vídeo, coluna Peso (kg), timer, novas dependências ou backend.

Verificação: build/type-check e 18 testes passaram, com QA em 360/390/430px. Consulte
`EXECUTION-CHANGES.md` para arquivos e decisões da etapa.

Em 04/10/2026 (domingo, descanso), o fluxo foi testado com fixture temporária em
`../../work/execution-qa`, sem alterar a rotina real. Para repetir esse QA, na pasta do
projeto execute `npm run dev -- --config ../../work/execution-qa/vite.config.ts` e abra
`http://127.0.0.1:5174/`. `/?case=no-cardio` testa o destino Avaliação.
A fixture importa os mesmos componentes/repositories e não participa do build entregue.

## Cardio

Meta, atividade e imagem vêm do snapshot. Tempo realizado obrigatório positivo, velocidade e
inclinação opcionais; decimais aceitam ponto/vírgula. Campos começam vazios e são preservados
na sessão a cada edição. Concluir registra completed; pular registra skipped sem tempo fictício.
Ambas resolvem a etapa, mas mantêm a sessão em andamento até a avaliação. Sem cardio, o último
exercício segue direto à Avaliação. Build/type-check e 23 testes passaram. Nenhuma dependência nova.
Veja CARDIO-CHANGES.md para inventário e roteiro de teste. Não há persistência ao recarregar.

## Avaliação final

Nota opcional 1–5 e observação opcional com limite de 300 caracteres. O rascunho pertence à sessão.
Salvar avaliação encerra com nota; Agora não encerra com review=null e decisão skipped. Ambas
registram completedAt, preservam todo o treino e voltam diretamente à Home com Concluído.
A disponibilidade do próximo treino continua baseada na data. finalizeReview centraliza a
transição, recusando exercícios/cardio pendentes. Build/type-check e 28 testes passaram.
Veja REVIEW-CHANGES.md para arquivos, decisões e roteiro completo. Nenhuma dependência nova.

## Rotina configurável — dados e domínio

Etapa 1 adiciona SequencedRoutine como especialização de Routine, com startDate, sequência de
WorkoutTemplates personalizados e calendário de sete dias sem vínculo fixo a treinos. Tipos
genéricos mantêm compatibilidade com as cinco telas. getScheduledWorkoutForDate centraliza
o avanço cíclico por calendário: descanso não avança; treino perdido não pausa. O retorno
distingue rotina inexistente, ainda não iniciada, descanso e treino programado.

Novo repository em memória é opt-in, sem registro nos providers. Mock novo é independente
da Home. Nomes livres, grupos internos estáveis, mapa provisório de imagens, cardio opcional,
ordenação por arrays e snapshots preservados. Nenhuma tela ou estilo foi alterado.
38 testes, type-check e build aprovados; nenhuma dependência nova.
Veja ROUTINE-DOMAIN-CHANGES.md para arquitetura, arquivos, compatibilidade e validação.

## Minha rotina — visão geral

Etapa 2 disponível em /rotina, por acesso direto. Carrega o mock de rotina por sequência pelo
repository, separado da rotina antiga usada pela Home. Permite adicionar treinos vazios,
Subir/Descer, excluir, alternar sete dias e Salvar rotina com feedback. Na Etapa 3, sequência vazia
pode ser salva como configuração incompleta; execução continua exigindo exercícios. Editar/detalhes abrem o editor.

Dados salvos persistem em memória ao navegar e voltar; recarregar reinicia os mocks.
Rascunhos não salvos são descartados ao sair. Home, execução e visual anterior permanecem intactos.
42 testes, type-check e build aprovados. Nenhuma dependência nova.
Veja ROUTINE-OVERVIEW-CHANGES.md para arquivos, decisões e teste.

Etapa 3 concluída: editor em /rotina/treinos/:workoutId, acessível pelos cards da visão geral.
Nome/grupos, ordenação/exclusão de exercícios, cardio e salvar/excluir treino.
Context do módulo mantém rascunhos entre as duas telas; voltar descarta edição do template.
Salvar treino também grava os ajustes pendentes da rotina. Repository permanece em memória.
46 testes, type-check e build aprovados. Veja ROUTINE-EDITOR-CHANGES.md para relatório completo.
Aguardar autorização para a Etapa 4; não há formulário de adicionar exercício.

## Exercícios personalizados — Etapa 4

Etapa 4 concluída: Adicionar exercício abre uma tela dedicada em
`/rotina/treinos/:workoutId/exercicios/novo`; tocar no nome de um exercício abre
`/rotina/treinos/:workoutId/exercicios/:exerciseId/editar`.
O mesmo formulário permite grupo único, nome livre, séries, repetições fixas/faixa e observação.
Adicionar/editar/excluir atualiza somente o draft; Salvar treino grava no repository em memória.
Voltar do formulário cancela seus campos; voltar do editor descarta o draft do treino.
51 testes, type-check e build aprovados. Nenhuma dependência nova.
Veja EXERCISE-EDITOR-CHANGES.md para inventário, decisões, testes e limitações.
Aguardar autorização para Etapa 5 — Dias de treino.

## Dias e programação — Etapa 5

Etapa 5 concluída na própria Minha rotina. A prévia de três datas utiliza o resolver oficial
e acompanha dias/ordem ainda não salvos. Nenhum dia ativo é configuração incompleta,
com aviso e salvamento desse estado sem programação executável. startDate mantém a decisão
anterior: data local na criação, preservada em todas as edições e salvamentos.
57 testes, type-check e build aprovados. Veja ROUTINE-CALENDAR-CHANGES.md para arquivos,
regra oficial, testes e limitações. Nenhuma dependência nova.
Essa integração anterior foi substituída pela Etapa 6 abaixo.

## Integração da rotina — Etapa 6

Home usa a rotina editável e o resolver central. Iniciar cria/restaura uma sessão antes
do Resumo; as etapas seguintes usam seu snapshot, incluindo exercícios personalizados
e cardio opcional. Conclusão atualiza a Home sem refresh, mantendo próximo treino bloqueado
pela data. Resetar treino de hoje fica exclusivamente em desenvolvimento.
65 testes, type-check e build passaram. Nenhuma dependência nova.
Relatório completo: [ROUTINE-INTEGRATION-CHANGES.md](ROUTINE-INTEGRATION-CHANGES.md).
Persistência permanece em memória; recarregar pode reiniciar os dados.
Etapa 6 encerrada, aguardando autorização para qualquer próxima etapa.
