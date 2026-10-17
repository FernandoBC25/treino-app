import type { WorkoutSession, WorkoutState } from '../types.ts';
import type { LocalDate, RoutineDay } from '../../routine/types.ts';
import { getDayAvailability } from '../../routine/availability.ts';

export function selectCurrentSession(state: WorkoutState) {
  return state.sessions.find((item) => item.id === state.currentSessionId) ?? null;
}

export function selectCurrentExercise(state: WorkoutState) {
  const session = selectCurrentSession(state);
  return session?.exercises.find((item) => item.prescriptionId === session.currentExerciseId) ?? null;
}

export function selectProgress(session: WorkoutSession) {
  const totalSets = session.prescription.exercises.reduce((sum, item) => sum + item.sets, 0);
  const performedSets = session.exercises.reduce((sum, item) => sum + item.sets.length, 0);
  const completedExercises = session.exercises.filter((item) => item.status === 'completed').length;
  const totalSteps = session.exercises.length + (session.prescription.cardio ? 1 : 0);
  const completedSteps = completedExercises + (session.prescription.cardio && ['completed', 'skipped'].includes(session.cardio.status) ? 1 : 0);
  return {
    totalSets, performedSets,
    completedExercises, totalSteps, completedSteps,
    totalExercises: session.exercises.length,
    percentage: totalSteps === 0 ? 0 : Math.round(completedSteps / totalSteps * 100),
  };
}

export function selectCanReview(session: WorkoutSession) {
  return session.status === 'in_progress'
    && session.exercises.length > 0
    && session.exercises.every((item) => item.status === 'completed')
    && (session.prescription.cardio ? ['completed', 'skipped'].includes(session.cardio.status) : session.cardio.status === 'not_applicable');
}

export function selectCanFinish(session: WorkoutSession) {
  return selectCanReview(session) && session.review !== null;
}

export function selectDayAvailability(
  state: WorkoutState,
  routineId: string,
  day: RoutineDay,
  scheduledDate: LocalDate,
  today: LocalDate,
) {
  const completed = state.sessions.some((item) => item.routineId === routineId
    && item.routineDayId === day.id && item.scheduledDate === scheduledDate && item.status === 'completed');
  return getDayAvailability(day, scheduledDate, today, completed);
}
