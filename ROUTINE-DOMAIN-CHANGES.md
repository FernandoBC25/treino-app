# Rotina configurável — Etapa 1: dados e domínio

## Arquitetura encontrada
React/TypeScript/Vite, testes nativos node:test. Routine contém sete RoutineDays; o dia de treino
antigo referencia um WorkoutTemplate. Exercícios antigos referenciam o catálogo Exercise e têm
suggestedLoadKg opcional. WorkoutSession preserva structuredClone da prescrição. Repositories
assíncronos e Context/reducer mantêm as sessões. Home usa buildRoutineSequence e disponibilidade
por data. Esses consumidores e mocks continuam operando no formato antigo nesta etapa.

## Arquivos criados
- src/features/routine/schedule.ts — retorno discriminado e estratégia de calendário.
- src/features/routine/validation.ts — invariantes da rotina configurável.
- src/features/routine/muscleGroupAssets.ts — mapa provisório de grupo para asset.
- src/data/mocks/sequencedRoutine.ts — exemplo independente da Home.
- src/data/repositories/sequencedRoutineRepository.ts — persistência em memória opt-in.
- tests/routine-schedule.test.ts — dez testes novos.
- ROUTINE-DOMAIN-CHANGES.md — este relatório.

## Arquivos modificados
- src/features/routine/types.ts — especializações dos tipos existentes.
- src/features/workout/types.ts — parâmetro do formato do snapshot, padrão antigo.
- src/features/workout/createSession.ts — apenas assinatura genérica; clonagem e lógica preservadas.
- src/data/repositories/contracts.ts — contratos reutilizáveis de leitura/escrita de Routine.
- README.md e FILES.md — documentação/inventário.

Nenhuma alteração em páginas, CSS, componentes, rotas, providers, reducer ou mocks já consumidos
pelas telas. Nenhuma dependência adicionada. Não há telas de configuração, integração com Home,
backend, banco ou autenticação.

## Modelo e compatibilidade
Routine continua sendo a entidade base com id/userId/name/days, agora parametrizada pelo tipo
do calendário. SequencedRoutine é uma especialização dela, com schedule='sequence', startDate e
sequence: WorkoutTemplate<'custom'>[]. Não é um segundo modelo de treino: usa WorkoutTemplate,
WorkoutExercise e RoutineDay existentes, adaptados por parâmetros de tipo.

Os parâmetros têm como padrão o formato anterior para não exigir migração das cinco telas:
- RoutineDay<'weekly'>: treino tem workoutTemplateId; descanso não tem.
- RoutineDay<'sequence'>: workout/rest por weekday, sem vínculo a WorkoutTemplate.
- WorkoutExercise<'catalog'>: formato atual.
- WorkoutExercise<'custom'>: id, name livre, muscleGroup estável, sets, repetitionTarget, notes opcional.
- WorkoutTemplate<'custom'>: exercícios livres e grupos estáveis.
- WorkoutSession<'custom'>: mesmo formato de execução/snapshot, com prescrição personalizada.

A nova rotina sempre representa explicitamente os sete dias, como treino ou descanso.
Não há vínculo fixo de segunda-feira a Peito. O array sequence define a ordem dos treinos;
o array exercises define a ordem dos exercícios. Não são mantidos índices redundantes que
possam divergir da posição. Repository copia e persiste os arrays sem reorganizá-los.

A incompatibilidade principal é o formato anterior das telas: elas esperam o catálogo e
dias vinculados a treinos. A especialização mantém essa compatibilidade temporária e impede
misturar formatos por acidente. A adoção da nova rotina nas telas exigirá adaptação posterior,
deliberadamente fora desta etapa. O criador atual ainda recebe um dia resolvido com treino;
somente o tipo da prescrição foi generalizado, sem integrar agendamento ou alterar snapshots.

## Calendário e estratégia
getScheduledWorkoutForDate(routine, date, strategy?) é o ponto de entrada único.
Retornos:
- noRoutine: não existe rotina.
- notStarted: data anterior a startDate.
- restDay: descanso programado.
- workout: prescrição, sequenceIndex, sequenceLabel e identificadores da ocorrência.

O MVP usa calendarScheduleStrategy. Conta dias ativos no intervalo [startDate, date), aplica
módulo pelo tamanho da sequência e resolve o treino do dia ativo consultado. Descanso não
incrementa o contador. Se startDate for descanso, o primeiro dia ativo recebe o primeiro treino.
Não consulta conclusão ou histórico: faltar não altera a terça-feira seguinte.
Semana completa contribui com a quantidade de dias ativos; no máximo seis dias residuais
são contados individualmente. Não percorre anos de calendário dia a dia.

Datas são civis YYYY-MM-DD, validadas pelos utilitários existentes. Matemática usa UTC e não
o timezone da máquina. Anos bissextos e transições de horário de verão não deslocam o índice.
Rotina sem dias ativos produz descanso. A sequência válida possui ao menos um treino.
Letras A…Z, AA… são derivadas da posição e nunca IDs de negócio; não há limite de quatro.

ScheduleStrategy isola a política: pode receber outra estratégia no mesmo ponto de entrada
posteriormente. Nenhuma estratégia baseada em conclusão foi implementada.

## Exercícios, grupos, imagens e cardio
Nome livre reside na prescrição personalizada, sem exigir Exercise do catálogo. IDs são únicos
por treino; nomes podem se repetir. MuscleGroup usa chest, triceps, back, biceps, legs, shoulders,
other. As metas usam a união existente fixed/range. Quantidades positivas e faixas coerentes
são validadas. Não há exercício duplicado na agenda.

Não há exerciseId, suggestedLoadKg ou carga planejada no formato personalizado. Carga permanece
em SetRecord/SetDraft da execução. O campo legado continua somente para compatibilidade.
Cardio é null ou prescrição com activity e targetMinutes positivo; imagem opcional.
Velocidade planejada é excluída do novo formato; velocidade/inclinação realizadas continuam
opcionais no CardioRecord já existente, sem alterações.

getMuscleGroupAsset centraliza o mapa de assets locais existentes. Mesmo grupo resolve a mesma
imagem, other resolve equipamento genérico. É preparação provisória, sem biblioteca nova,
geração de imagens ou alterações às imagens atualmente mostradas nas telas.

## Persistência e snapshot
RoutineRepository<T> compartilha getForUser; MutableRoutineRepository<T> acrescenta save.
createSequencedRoutineRepository(initial) implementa leitura/gravação em memória de uma rotina
por usuário, valida no save e faz cópias estruturadas na entrada/saída. Não é registrado no
RepositoryProvider; os mocks atuais não são substituídos. Recarregar não persiste esse store.

createSession conserva structuredClone do WorkoutTemplate e os registros de séries vazios.
Teste personalizado confirma que editar nome, séries e repetições depois não altera o snapshot.
A resolução também devolve uma cópia do treino, evitando mutação acidental da rotina.

## Testes e resultados
38 testes aprovados: os 28 existentes e 10 novos. Novos testes cobrem primeiro/segundo dia,
descanso e dia após descanso, ciclo, virada de semana, quatro semanas depois, treino perdido,
datas anteriores, rotina inexistente, startDate em descanso, tamanhos 2/3/5/27, nenhum dia ativo,
um dia ativo, ano bissexto/virada de ano, 1.200 consultas comparadas com uma contagem de referência,
troca da estratégia, validação, mapa de imagens, cópias e ordem no repository e snapshot.
Build e type-check aprovados. Executar na pasta do projeto:
npm test
npm run type-check
npm run build

Etapa concluída. Aguardar autorização para Etapa 2.

