# Tela 1 — Home

## Arquivos criados

- `src/app/routePaths.ts`
- `src/components/ui/Icon.tsx`
- `src/features/routine/sequence.ts`
- `src/pages/home/Home.tsx`
- `src/pages/home/useHomeData.ts`
- `src/pages/home/home.css`
- `src/pages/home/components/HomeHeader.tsx`
- `src/pages/home/components/RoutinePath.tsx`
- `src/pages/home/components/WorkoutDayCard.tsx`
- `src/assets/dumbbell.png`
- `src/assets/back-machine.png`
- `src/assets/leg-press.png`
- `src/assets/ASSETS.md`
- `tests/sequence.test.ts`
- `HOME-CHANGES.md`

## Arquivos alterados

- `src/app/routes.tsx`: somente a rota Home ganha conteúdo.
- `src/features/routine/types.ts`: imagem opcional no treino.
- `src/data/mocks/user.ts`: nome Fernando nos dados.
- `src/data/mocks/exercises.ts`: catálogo ampliado para os exemplos de treino.
- `src/data/mocks/routine.ts`: exemplos semanais e imagens por treino; domingo continua descanso.
- `src/data/mocks/history.ts`: sessão fictícia concluída no dia anterior, quando é treino.
- `src/utils/date.ts`: deslocamento de datas e nome do dia em português.
- `src/styles/tokens.css`: verde e tons de texto alinhados ao protótipo.
- `README.md` e `FILES.md`: documentação atualizada.

O build gera arquivos em `dist`, que não são código fonte. Nenhuma dependência nova.

## Estados do caminho

Concluído usa verde e check; parcial usa amarelo e indicador de progresso; não realizado
usa vermelho suave e indicador discreto. Hoje recebe borda verde e maior destaque.
Treino futuro usa cinza e cadeado, sem link de início. Descanso aparece com lua e texto,
sem exercícios ou botão. Todos derivam dos modelos e registros.

## Verificação

`npm run build` (inclui type-check) e `npm test`. Testes de sequência cobrem histórico,
descanso, bloqueio mesmo após conclusão, semana seguinte e dados configuráveis.
Prévia no navegador em 360, 390 e 430px, sem overflow horizontal, com imagens carregadas
e sem erros de console. O botão foi verificado apontando para o treino correto.

## Execução

Na pasta `outputs/treino-app`, execute `npm run dev` e abra a URL indicada.
O Resumo permanece vazio nesta etapa; use Voltar do navegador para retornar à Home.
