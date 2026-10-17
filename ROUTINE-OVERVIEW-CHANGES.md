# Minha rotina — Etapa 2: visão geral

## Criados
- src/pages/routine-overview/RoutineOverview.tsx
- src/pages/routine-overview/useRoutineOverview.ts
- src/pages/routine-overview/routine.css
- src/pages/routine-overview/components/RoutineWorkoutCard.tsx
- src/pages/routine-overview/components/RoutineWeekdays.tsx
- src/features/routine/editing.ts
- tests/routine-editing.test.ts
- ROUTINE-OVERVIEW-CHANGES.md

## Modificados
- src/app/routePaths.ts e src/app/routes.tsx: /rotina.
- src/data/repositories/contracts.ts: managedRoutine opcional, separado da rotina antiga.
- src/data/repositories/mockRepositories.ts: instancia repository da Etapa 1 com seu mock.
- src/features/routine/validation.ts: permite treino configurável vazio nesta etapa.
- src/components/ui/Icon.tsx: ícones reutilizáveis de edição e configuração.
- README.md e FILES.md.

## Interface
Acesso direto em /rotina, sem botão novo na Home.
Cabeçalho e subtítulo, Visão geral selecionada e Editar desabilitado.
Lista com letras derivadas da posição, nomes, grupos, quantidade real de exercícios,
cardio e duração quando previsto. Imagens pelo grupo principal usando mapa da Etapa 1.
Não foram inventadas contagens de seis exercícios ou cardio em todos os treinos para imitar
o mockup: a interface mostra os dados reais carregados.

RoutineWorkoutCard mostra edição/detalhes com mensagem Em desenvolvimento. Subir/Descer
fazem ordenação simples; Excluir retira do rascunho. As letras são recalculadas após cada mudança,
sem alterar os IDs dos treinos. Sem drag-and-drop ou edição de conteúdo.

Adicionar treino cria um WorkoutTemplate personalizado vazio no final, com ID novo, nome
provisório Novo treino [letra], exercícios vazios, sem grupo definido e cardio=null.
A validação da configuração foi ajustada para permitir esses templates vazios, conforme pedido;
createSession continua recusando iniciar um treino sem exercícios.
Excluir todos exibe o estado vazio; salvar sequência vazia é bloqueado com mensagem.
Sem rotina armazenada, Criar minha rotina inicia o rascunho com o primeiro treino, startDate
de hoje no fuso do usuário e sete dias inicialmente em descanso, para seleção pelo usuário.

RoutineWeekdays oferece SEG…DOM com aria-pressed, verde para ativo e cinza para descanso.
Não associa dias a um treino específico. A edição conserva startDate e os demais dados.

## Dados e salvamento
useRoutineOverview carrega usuário e managedRoutine através do RepositoryProvider existente.
managedRoutine usa createSequencedRoutineRepository da Etapa 1; routine antiga continua sendo
usada pela Home. Não existe integração da nova sequência com execução, disponibilidade ou Home.

Mudanças ficam no rascunho desta página até Salvar rotina. O botão valida ao menos um treino,
salva ordem, adições/exclusões e dias pelo repository, mostra Rotina salva com sucesso e permanece
na mesma tela. Não há backend, autenticação ou store de estado adicional. Enquanto salva, ações
de mudança ficam bloqueadas para evitar inconsistência.

Persistência atual em memória, como na Etapa 1: salvar permanece disponível ao navegar e voltar,
mas recarregar reinicia os mocks. Alterações não salvas são descartadas ao sair da página.
Não foram adicionados localStorage, novas dependências ou telas de edição.

## Verificação
42 testes aprovados (38 anteriores + 4 novos), cobrindo adição vazia, proteção da execução,
ordenação/limites, exclusão até vazio, alternância de dias, criação inicial, salvamento e leitura.
Type-check e build aprovados.

QA no aplicativo em /rotina:
- dados reais e sete dias carregados;
- reordenar A/B, ativar quarta e adicionar E;
- salvar, sair para Home e voltar confirma ordem/dias;
- Home preserva Peito + Tríceps na segunda e terça bloqueada;
- edição informa Em desenvolvimento;
- excluir todos e salvar mostra validação;
- criar primeiro treino vazio e salvar funciona;
- 360/390/430px sem overflow horizontal, imagens carregadas e sem erros de console.

## Testar
Na pasta outputs/treino-app: npm run dev
Abra http://127.0.0.1:5173/rotina (ou a porta indicada pelo Vite).
Experimente Subir/Descer, dias ativos, adicionar/excluir e Salvar rotina.
Use Voltar para Home e o Voltar do navegador para confirmar o salvamento em memória.

Prévia: ../routine-overview-preview.jpg.
Aguardar avaliação desta etapa. Edição de treino/exercícios, nova página de dias e integração
da rotina com a Home permanecem fora do escopo.

