import type { LocalDate, Routine, RoutineDay, WorkoutTemplate } from './types.ts';
import type { WorkoutSession } from '../workout/types.ts';
import { getDayAvailability } from './availability.ts';
import { addDays, weekdayOf } from '../../utils/date.ts';

export type SequenceStatus = 'completed' | 'partial' | 'missed' | 'current' | 'locked' | 'rest';
export interface SequenceItem {
  date: LocalDate;
  day: RoutineDay;
  position: 'previous' | 'today' | 'next';
  status: SequenceStatus;
  workout: WorkoutTemplate | null;
  canStart: boolean;
}

/** Ocorrências ao redor de hoje, incluindo descanso e virada de semana. */
export function buildRoutineSequence(
  routine: Routine,
  workouts: WorkoutTemplate[],
  sessions: WorkoutSession[],
  today: LocalDate,
): SequenceItem[] {
  const findDay = (date: LocalDate) => routine.days.find((day) => day.weekday === weekdayOf(date));
  const neighbor = (direction: -1 | 1) => {
    for (let offset = 1; offset <= 7; offset++) {
      const date = addDays(today, offset * direction);
      if (findDay(date)) return date;
    }
    return null;
  };
  const occurrences = [
    { date: neighbor(-1), position: 'previous' as const },
    { date: today, position: 'today' as const },
    { date: neighbor(1), position: 'next' as const },
  ];
  return occurrences.flatMap(({ date, position }): SequenceItem[] => {
    if (!date) return [];
    const day = findDay(date);
    if (!day) return [];
    const records = sessions.filter((session) => session.userId === routine.userId
      && session.routineId === routine.id && session.routineDayId === day.id && session.scheduledDate === date);
    const completed = records.some((session) => session.status === 'completed');
    const performed = records.some((session) => session.exercises.some((exercise) => exercise.sets.length > 0 || exercise.drafts?.some((draft) => draft.loadKg.trim() || draft.repetitions.trim()))
      || session.cardio.status === 'completed');
    const availability = getDayAvailability(day, date, today, completed);
    const workout = day.kind === 'workout' ? workouts.find((item) => item.id === day.workoutTemplateId) ?? null : null;
    const status: SequenceStatus = availability === 'rest' ? 'rest'
      : availability === 'locked' ? 'locked'
      : completed ? 'completed'
      : position === 'today' ? 'current'
      : performed ? 'partial' : 'missed';
    return [{ date, day, position, status, workout, canStart: availability === 'available' && workout !== null }];
  });
}
