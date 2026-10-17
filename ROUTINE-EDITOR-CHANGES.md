# Etapa 3 — Criar/Editar Treino

Implementação exclusiva desta etapa. Nenhuma dependência instalada. Etapa 4 não implementada.

## Arquivos criados

- `src/features/routine/RoutineDraftProvider.tsx`: Context limitado às rotas de configuração.
- `src/features/routine/workoutEditing.ts`: substituição do template, ordenação/exclusão de exercícios e validação do editor.
- `src/pages/routine-workout-editor/RoutineWorkoutEditor.tsx`: composição da tela.
- `src/pages/routine-workout-editor/useWorkoutEditor.ts`: cópia de edição e ações de salvar/excluir.
- `src/pages/routine-workout-editor/editor.css`: estilos mobile e modal.
- `src/pages/routine-workout-editor/components/EditorExerciseCard.tsx`: card compacto reutilizado na lista.
- `src/pages/routine-workout-editor/components/WorkoutIdentityDialog.tsx`: modal de nome/grupos.
- `tests/workout-editing.test.ts`: quatro testes novos de edição e preservação de snapshots.
- Este relatório e `routine-editor-preview.jpg` / `routine-identity-preview.jpg`.

## Arquivos modificados ou movidos

- `src/pages/routine-overview/useRoutineOverview.ts` movido para `src/features/routine/useRoutineDraft.ts`: carregamento e repository compartilhados; persistência explícita; rotina vazia permitida.
- `src/pages/routine-overview/RoutineOverview.tsx`: usa Context do módulo; lápis e detalhes abrem o editor.
- `src/app/routes.tsx` e `src/app/routePaths.ts`: rota e provider de configuração.
- `src/features/routine/validation.ts`: permite sequência vazia como configuração incompleta.
- `src/features/routine/schedule.ts`: resultado `incompleteRoutine` para sequência vazia, sem resolver sessão executável. A estratégia de calendário das rotinas com treinos permanece igual.
- `tests/routine-editing.test.ts` e `tests/routine-schedule.test.ts`: atualizados para a regra de configuração vazia desta etapa.
- `README.md` e `FILES.md`: documentação atualizada.

## Comportamento e decisões

1. Rota: `/rotina/treinos/:workoutId`. Acesso por lápis ou seta em `/rotina`. Voltar retorna à visão geral.
2. Criação e edição usam o mesmo `WorkoutTemplate<'custom'>`, dentro de `SequencedRoutine`. Não há modelos paralelos. `appendWorkout` continua sendo o único ponto de criação: UUID estável, final da sequência, zero exercícios e cardio nulo.
3. Nome livre em `name`, grupos em `muscleGroups` com valores internos existentes. Não há geração obrigatória do nome pelos grupos. Editor exige nome não vazio e pelo menos um grupo ao salvar.
4. Modal permite múltiplos grupos, salvar/cancelar/fechar e Escape. Usa `dialog` nativo para foco modal. Chips também permitem remover grupos; validação impede salvar o treino sem grupos.
5. A primeira seleção determina a imagem principal através de `getMuscleGroupAsset`. Cards de exercícios usam o mesmo resolver pelo seu grupo, sem caminhos de assets. Assets existentes foram reutilizados; alguns são fotos de equipamentos/exercícios, portanto o estilo das imagens não reproduz integralmente os cartoons do protótipo.
6. Exercícios mostram posição, grupo, nome, séries, meta fixa ou faixa, imagem e ações. Os mocks atuais têm dois exercícios no Treino A; não foram substituídos pela lista ilustrativa de seis do protótipo nem criada biblioteca.
7. Subir/descer troca posições no array, que já é a fonte persistida da ordem. IDs e dados permanecem estáveis; não há segundo campo de ordem para sincronizar. Limites são desativados.
8. Excluir exercício filtra seu ID, atualiza contagem e numeração derivadas, e permanece no rascunho até salvar. É possível salvar um treino sem exercícios para configuração futura; a execução existente continua recusando esse caso.
9. Cardio desligado significa `null`. Ligado exige duração finita positiva, aceita decimais e mantém a atividade existente quando sua duração é editada. Ao habilitar do zero usa atividade genérica `Cardio` e meta inicial de 30 minutos. Desligar e habilitar novamente reinicia a meta em 30. Não são adicionados velocidade, inclinação ou outros campos.
10. A visão geral e o editor compartilham um rascunho de rotina apenas enquanto estão nas rotas do módulo. Isso permite editar treinos recém-adicionados sem persistência antecipada. O editor faz sua própria cópia do template: voltar descarta somente essa edição, mantendo o rascunho da visão geral.
11. Salvar valida o template, substitui-o pelo ID na mesma posição e grava o agregado pelo repository existente. Depois retorna à visão geral sem reload. Salvar treino também grava ajustes pendentes da visão geral (dias, sequência e novos treinos); isso está explicitado na tela.
12. Excluir treino grava a remoção pelo repository e retorna à visão geral. Também grava os demais ajustes pendentes da rotina. Letras são recalculadas por posição; remover B de A/B/C/D resulta em A/B/C, preservando IDs. Exclusões não usam confirmação adicional, seguindo o padrão da visão geral.
13. Sequência vazia pode ser salva e exibida pela visão geral. O domínio retorna configuração incompleta, sem treino fictício ou divisão por zero.
14. Sair das rotas do módulo descarta alterações ainda não salvas. Templates salvos permanecem no repository em memória durante navegação; recarregar restaura os mocks, conforme a base existente.
15. Nenhuma sessão/histórico é atualizado ao salvar templates. Teste cria uma sessão, altera e salva o template e compara a sessão inteira com seu snapshot anterior.

## Validação

- `npm test`: 46 testes passaram, zero falhas.
- `npm run build`: type-check (`tsc --noEmit`) e build Vite passaram.
- Navegador: abrir A; editar nome/grupos; cancelar modal/voltar sem salvar; ordenar; excluir exercício; cardio desligado e reaberto; habilitar e rejeitar duração zero; editar duração e salvar; retornar e reabrir; adicionar treino vazio e validar grupos; salvar novo treino; excluir treino intermediário e último; representar/salvar configuração vazia; aviso de Adicionar exercício.
- Layout e modal verificados em 360/390/430 px, sem overflow horizontal. Console sem erros durante verificação final.
- Um erro de codificação de arquivo foi encontrado no primeiro build e corrigido para UTF-8; build final aprovado.

## Execução local

Na pasta `outputs/treino-app`, executar `npm run dev -- --host 127.0.0.1`.
A prévia desta etapa está em `http://127.0.0.1:5174/rotina`, pois a porta 5173 já estava ocupada.
Para uma instalação nova, executar `npm install` antes. Não há backend ou autenticação.

Aguardar autorização para a Etapa 4 — formulário de adicionar exercício.
