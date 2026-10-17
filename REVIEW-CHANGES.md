# Tela 5 — Avaliação final

## Arquivos criados
- src/pages/workout-review/WorkoutReview.tsx
- src/pages/workout-review/useWorkoutReview.ts
- src/pages/workout-review/review.css
- src/pages/workout-review/components/ReviewHeader.tsx
- src/pages/workout-review/components/RatingPicker.tsx
- src/pages/workout-review/components/ReviewComment.tsx
- src/features/workout/review.ts
- tests/review.test.ts
- REVIEW-CHANGES.md

## Modificados
- src/features/workout/types.ts: ReviewDraft, reviewDecision, signals opcionais no modelo.
- src/features/workout/state/selectors.ts: selectCanReview verifica musculação e cardio resolvidos.
- src/features/workout/state/workoutReducer.ts: edição do rascunho e finalização atômica.
- src/app/routes.tsx: avaliação integrada.
- README.md e FILES.md.

## Comportamento
Nota numérica 1–5, escolha única por radios nativos acessíveis. Nenhuma opção é selecionada
automaticamente. Salvar sem nota pede seleção ou Agora não. Observação opcional, limite de
300 caracteres e contador conforme protótipo. Botão Salvar avaliação contém somente texto.

ReviewDraft pertence à WorkoutSession; voltar ao cardio ou último exercício preserva nota,
comentário e registros anteriores. Resultado usa review.rating e review.notes (omitido se
vazio). Modelo comporta signals opcionais pain/weakness/discomfort para evolução, sem novos campos
na interface. reviewDecision distingue submitted de skipped; Agora não resulta em review=null,
não em nota 3. O comentário em rascunho também é descartado se escolher Agora não.

finalizeReview é a política central: exige todos os exercícios concluídos, cardio realizado ou
pulado se prescrito, valida dados/data, grava completedAt, status=completed e review/decisão em uma
única transição. A ação antiga finish também passa por essa política. Sessão concluída não pode
ser alterada/finalizada de novo. Acesso antecipado à rota volta à etapa pendente; sessão já concluída
volta à Home. Com cardio, voltar vai ao Cardio; sem cardio, ao último exercício.

Home já combina Context e repository dando prioridade à versão central atual da sessão:
a conclusão aparece imediatamente. Sua política por data permanece intacta: finalizar hoje
não libera amanhã. Não foram acrescentados rostinhos à Home aprovada ou tela de histórico.

Snapshot, exercícios, séries, repetições, cargas, cardio e data seguem associados à sessão
concluída, junto da nota/comentário opcionais. Provider sincroniza o repository em memória.
Navegar preserva dados; recarregar continua reiniciando mocks. Nenhuma dependência nova.

## Verificação e teste
28 testes passaram, incluindo cinco novos sobre finalização com/sem nota, comentário,
rascunho, guardas de etapas, histórico preservado e Home/próximo dia.
Build e type-check passaram. QA mobile 360/390/430: cinco opções sem overflow, apenas
uma selecionada, botão principal sem ícones, volta ao cardio preservando dados e salvar
levando diretamente à Home com Concluído e próximo dia Bloqueado.

Na pasta outputs/treino-app: npm run dev.
Home -> Resumo -> Iniciar treino -> Concluir e avançar nos exercícios ->
Cardio se configurado (concluir ou pular) -> Avaliação -> escolher nota/comentário ->
Salvar avaliação -> Home Concluído.
Repita com Agora não, sem selecionar nota: também finaliza.
Para treino sem cardio, o último exercício leva diretamente à Avaliação.

Em 04/10/2026 o mock real tem descanso. Para testar o exemplo hoje, a fixture existente fora
do build configura seu próprio repository temporário:
npm run dev -- --config ../../work/execution-qa/vite.config.ts
http://127.0.0.1:5174/ usa Peito + Tríceps com cardio;
http://127.0.0.1:5174/?case=no-cardio usa Pernas sem cardio.
As regras da rotina real não são alteradas.

