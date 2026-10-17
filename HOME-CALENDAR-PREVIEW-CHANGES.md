# Home — programação com descansos antecipados

A Home mostra hoje e os próximos três dias consecutivos, incluindo descanso. Mantém os cards, linha vertical e destaque verde de hoje. Descanso utiliza título “Dia de descanso”, ícone de lua e card com aparência diferenciada e compacta. Treinos mostram nome, grupos e estado; somente o treino de hoje pode ser iniciado/retomado.

`buildCalendarPreview` consulta o mesmo `getScheduledWorkoutForDate` para cada data. Não há novo resolver nem cálculo de posições A/B/C/D. O helper de apresentação foi extraído para compartilhar o tratamento de estados com `buildManagedTimeline`. A Home passa a usar a prévia consecutiva em lugar do conjunto anterior/hoje/próximo ativo; a informação do próximo treino efetivo permanece separada abaixo da lista, usando a busca anterior. Assim, na terça, quarta descanso fica visível e “Próximo treino” aponta para quinta C.

O limite de quatro datas mantém a prévia compacta. Consultar períodos maiores poderá ser implementado posteriormente; nenhum botão ou fluxo adicional foi criado. Datas anteriores a startDate não geram treino fictício; estados vazios/incompletos mantêm o tratamento existente. Simulação continua sendo a fonte da data durante os testes. Sessões, rotina e registros existentes não são alterados pela apresentação.

## Arquivos alterados

- `src/features/workout/routineIntegration.ts`: helper compartilhado e buildCalendarPreview.
- `src/pages/home/Home.tsx`: prévia consecutiva e informação separada do próximo treino ativo.
- `src/pages/home/components/WorkoutDayCard.tsx`: data, grupos, rótulo Programado e título de descanso.
- `src/pages/home/components/RoutinePath.tsx`: descrição acessível da programação.
- `src/pages/home/home.css`: descanso compacto e texto do próximo treino.
- `README.md` e `FILES.md`: documentação.

Criados: `tests/home-calendar-preview.test.ts`, este relatório e `home-calendar-preview.jpg`.

## Validação

- **73 testes passaram**, incluindo três novos: segunda A/terça B/quarta descanso/quinta C; sábado visível e sequência domingo A/segunda B; data simulada, descanso sem início e sessões intactas.
- **Type-check e build aprovados** (`npm run build` executa tsc --noEmit).
- Navegador: simulado 05/10 mostra quarta antecipadamente; 06/10 mostra quarta e próximo treino C; 07/10 mostra descanso hoje e sábado futuro, sem botão de iniciar/retomar; voltar a 05/10 restaura a prévia correspondente.
- Layout verificado em 360/390/430 px, sem overflow horizontal. Screenshot de 390 px anexada.

Nenhuma dependência nova. Alteração concluída; aguardar autorização para próximo trabalho.
