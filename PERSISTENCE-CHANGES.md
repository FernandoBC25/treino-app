# Correção da Etapa 7.3 — Persistência e recuperação

## 1. Causas encontradas

- **F5:** factories criavam uma Map de rotinas a partir do mock e um array vazio de sessões. Não havia localStorage, IndexedDB ou qualquer armazenamento durável.
- **Fechar/reabrir:** os mesmos dados em memória desapareciam com o documento do navegador. Templates pertencem ao aggregate SequencedRoutine e também eram recriados.
- **Interrupção:** não existia dado durável a recuperar. Home oferecia retomada apenas da ocorrência de hoje, sem acesso explícito a sessões de datas anteriores.
- **Séries:** persistência anterior era um useEffect com fila assíncrona após o render. Mesmo que o repository fosse persistente, o caminho deixava uma janela entre editar e gravar.
- **Simulação:** sessões isoladas, mas em memória; seleção de data também era reinicializada.

## 2. Arquivos

Criados: `src/data/repositories/localStore.ts`, `localRepositories.ts`, `storageValidation.ts`; `src/features/workout/state/workoutStore.ts`; `src/app/clock/clockPreferences.ts`; `tests/local-persistence.test.ts`; este relatório.

Alterados: `src/data/repositories/contracts.ts`, `mockRepositories.ts`, `simulationRepositories.ts`; `src/app/providers.tsx`, `clock/AppClock.tsx`; `src/features/workout/state/WorkoutProvider.tsx`, `workoutReducer.ts`, `src/features/workout/flow.ts`; `src/features/routine/useRoutineDraft.ts`; `src/pages/home/useHomeData.ts`, `Home.tsx`, `home.css`, `components/DateSimulator.tsx`; `src/pages/workout-summary/useWorkoutSummary.ts`; `README.md`, `FILES.md`.

## 3. Mecanismo

localStorage do navegador e origem atuais, com envelopes `{ version: 1, data: ... }`:

- `treino-pessoal:v1:routines`: aggregate completo, incluindo templates, sequência, exercícios, notas, séries/reps, cardio, dias e startDate.
- `treino-pessoal:v1:sessions:real`: sessões reais completas, incluindo snapshots e drafts.
- `treino-pessoal:v1:sessions:simulation`: sessões simuladas completas, separadas das reais.
- `treino-pessoal:v1:dev-clock`: seleção/ativação do simulador, somente DEV.

Os contratos assíncronos existentes foram mantidos. Há um caminho síncrono opcional `saveImmediately` para execução local. O Context usa o mesmo reducer através de um pequeno store observado com useSyncExternalStore: a gravação ocorre dentro de dispatch, antes de devolver o controle ao evento, sem depender de efeitos, debounce ou conclusão. O storage é a fonte durável; o estado React representa as edições em uso.

Repositories de produção leem o documento existente antes de salvar. Mocks só inicializam uma chave ainda inexistente; um documento vazio deliberado continua vazio. O nome legado mockRepositories foi mantido para evitar reorganização desnecessária, mas suas rotinas e sessões agora usam os repositories locais. Implementações em memória permanecem como fixtures dos testes.

JSON inválido, versão desconhecida ou conteúdo incompatível bloqueiam leitura e sobrescrita, mantendo os bytes originais. Nenhuma limpeza automática é feita. Quota e acesso negado geram erro visível; durante edição a sessão fica no estado em memória, sem anunciar sucesso de salvamento. Dados de versões futuras não são migrados por suposição.

## 4. Recuperação

Home lê sessões persistidas. O card de hoje oferece Retomar treino para a ocorrência correspondente. Sessões pendentes de outras datas aparecem em um aviso compacto com data, nome e botão **Continuar treino de DD/MM/AAAA**, separado do treino de hoje.

A retomada explícita ativa a sessão existente e usa `resumeSessionStep`: exercício atual/prescrição pendente, cardio pendente ou avaliação. Rascunhos de séries, cardio e avaliação são recuperados. Atualizar uma rota de sessão também consulta o repository e restaura a execução. Selecionar uma pendência não finaliza nem elimina as outras; apenas troca o ponteiro da sessão em uso.

## 5. Duplicação

Home continua relendo sessões antes de iniciar e reutilizando a mesma ocorrência. Repository valida unicidade de ID e de usuário/rotina/data, inclusive ao gravar, impedindo segundo ID para a ocorrência. Sessões concluídas não reabrem como in_progress. Simulação permite pendências de outras datas, mantendo uma ocorrência por data.

## 6. Snapshots

Rotina e sessões têm documentos separados. Editar template grava somente a rotina. O repository de sessões rejeita alterações da identidade, data, startedAt ou prescrição de uma sessão já armazenada. Registros de execução e rascunhos são atualizados pelo ID da sessão, sem reconsultar o template para reconstruí-la. Conclusões e histórico persistem no mesmo documento de sessões; nenhuma tela de Histórico foi criada.

## 7. Datas simuladas

Mantêm repository separado, agora persistente. O simulador também recupera seleção/ativação após recarregar ou reabrir na mesma origem. Registros continuam usando scheduledDate do snapshot; mudar o dia não move registros. Produção não instancia o armazenamento de simulação nem o controle DEV. O reset de desenvolvimento existente atua apenas no bucket ativo e na ocorrência escolhida; não foi usado para validar esta correção.

## 8. Testes

`npm test`: **79 aprovados, 0 falhas**, incluindo seis novos testes abrangendo:

- alteração da rotina completa e leitura por nova instância do repository;
- armazenamento inicialmente vazio sem ressuscitar mocks;
- gravação síncrona de carga/reps e draft parcial, recuperação e posição correta;
- reutilização da mesma sessão e rejeição de duplicata;
- snapshot intacto após edição, dados de cardio/avaliação e conclusão persistidos;
- seleção do simulador e sessão simulada concluída recuperadas por novas instâncias, sem mistura com dados reais;
- JSON inválido, versão desconhecida, esquema inválido, quota e acesso negado, sem perda silenciosa.

Os testes existentes do fluxo das cinco telas, calendário, edição, descanso e programação continuam passando. A recriação dos repositories contra o mesmo armazenamento é automatizada; esses testes não são uma alegação de validação visual do navegador.

**Verificação manual de F5 e fechar/reabrir ainda pendente:** a tentativa de computer-use foi interrompida porque não foi possível confirmar com segurança a URL atual do Chrome. Nenhuma ação de navegação ou alteração de dados foi feita nessa tentativa. O processo completo do navegador não foi fechado.

Para conferir manualmente: em `outputs/treino-app`, execute `npm run dev` e use sempre a mesma URL/porta. Salve uma edição em Minha rotina, atualize e confira; inicie o treino, preencha carga/reps e pressione F5; volte à Home e retome; feche apenas a aba e abra a mesma URL; repita com simulação ativa e finalize para conferir Concluído após F5. Uma pendência antiga deve aparecer com sua data explícita.

## 9. Comandos

- `npm test`: aprovado, 79 testes.
- `npm run build`: aprovado, incluindo `tsc --noEmit` (type-check).
- Nenhuma dependência instalada.

## 10. Limites

- Dados ficam neste perfil de navegador e origem (protocolo/host/porta). localhost e 127.0.0.1, ou portas diferentes, possuem armazenamentos distintos. Não há sincronização entre dispositivos.
- Limpar dados do site, usar modo privado, bloquear armazenamento ou atingir a quota pode impedir conservação. Avisos são exibidos; não há backend/backup remoto.
- Dados que já desapareceram antes desta correção, por nunca terem sido gravados em armazenamento durável, não podem ser reconstruídos. Nenhum dado persistido existente é removido pela inicialização.
- Esta implementação é para uso em uma aba. Não há resolução de conflitos de edição concorrente entre várias abas.
- Alterações do editor de rotina/exercício continuam sendo drafts até o usuário pressionar Salvar, conforme o fluxo aprovado. Execução salva a cada alteração.
- Dados inválidos são preservados e exigem análise/reparo explícito; não há reset destrutivo ou migração silenciosa.
- Os testes manuais de navegador acima permanecem pendentes pela limitação da ferramenta nesta sessão.

Correções implementadas e verificações automatizadas concluídas. Aguardar autorização para próximo trabalho.
