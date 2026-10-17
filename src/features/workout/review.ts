import type { ReviewDraft, WorkoutReview, WorkoutSession } from './types.ts';
import { selectCanReview } from './state/selectors.ts';

export const REVIEW_NOTE_LIMIT = 300;

export function getReviewDraft(session: WorkoutSession): ReviewDraft {
  return session.reviewDraft ?? { rating: session.review?.rating ?? null, notes: session.review?.notes ?? '' };
}

export function collectReview(session: WorkoutSession): WorkoutReview {
  const draft = getReviewDraft(session);
  if (draft.rating === null || ![1, 2, 3, 4, 5].includes(draft.rating)) throw new Error('Selecione como foi seu treino ou escolha Agora não.');
  const notes = draft.notes.trim();
  return { rating: draft.rating, ...(notes ? { notes } : {}) };
}

/** Uma única transição encerra a sessão com ou sem avaliação, mantendo seu histórico. */
export function finalizeReview(session: WorkoutSession, review: WorkoutReview | null, completedAt: string): WorkoutSession {
  if (!selectCanReview(session)) throw new Error('Conclua os exercícios e resolva o cardio antes de finalizar.');
  if (!Number.isFinite(Date.parse(completedAt)) || Date.parse(completedAt) < Date.parse(session.startedAt)) throw new Error('Data de conclusão inválida.');
  if (review && (![1, 2, 3, 4, 5].includes(review.rating) || (review.notes?.length ?? 0) > REVIEW_NOTE_LIMIT)) throw new Error('Avaliação inválida.');
  return { ...session, status: 'completed', completedAt, currentExerciseId: null,
    review: review ? { ...review } : null, reviewDecision: review ? 'submitted' : 'skipped', reviewDraft: undefined };
}

