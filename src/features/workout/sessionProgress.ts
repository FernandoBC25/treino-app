import type { WorkoutSession } from './types.ts';

/** Preparar o snapshot no Resumo não significa começar a execução. */
export function hasExecutionStarted(session: WorkoutSession): boolean {
  return session.executionStarted === true || session.status === 'completed'
    || session.exercises.some((item) => item.status === 'completed' || item.sets.length > 0 || Boolean(item.drafts?.length))
    || session.currentExerciseId !== session.prescription.exercises[0]?.id
    || Boolean(session.cardioDraft || session.reviewDraft || session.review)
    || ['completed', 'skipped'].includes(session.cardio.status);
}
