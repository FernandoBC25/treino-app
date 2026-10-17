import type { WorkoutSession } from './types.ts';

/** Decisão única para o fluxo após a musculação, inclusive ao retomar a sessão. */
export function postExercisesStep(session: WorkoutSession) {
  return session.prescription.cardio && session.cardio.status === 'pending' ? 'cardio' as const : 'review' as const;
}

export function resumeSessionStep(session: WorkoutSession) {
  const pending = session.prescription.exercises.find((item) => session.exercises.find((execution) => execution.prescriptionId === item.id)?.status !== 'completed');
  const exerciseId = session.currentExerciseId ?? pending?.id;
  return exerciseId ? { kind: 'exercise' as const, exerciseId } : { kind: postExercisesStep(session) };
}

