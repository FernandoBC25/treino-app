import type { Routine, User, WorkoutTemplate } from '../routine/types.ts';
import type { WorkoutSession } from './types.ts';
import type { StartSessionInput } from './createSession.ts';
import { createSession } from './createSession.ts';
import { getDayAvailability } from '../routine/availability.ts';
import { todayInTimeZone, weekdayOf } from '../../utils/date.ts';

export function prepareWorkoutStart(
  user: User,
  routine: Routine,
  workout: WorkoutTemplate,
  sessions: WorkoutSession[],
  id: string,
  now = new Date(),
): { session: WorkoutSession; input: StartSessionInput | null } {
  const today = todayInTimeZone(user.timeZone, now);
  const day = routine.days.find((item) => item.weekday === weekdayOf(today));
  if (routine.userId !== user.id || !day || day.kind !== 'workout' || day.workoutTemplateId !== workout.id) {
    throw new Error('Este treino não está programado para hoje.');
  }
  const records = sessions.filter((item) => item.userId === user.id);
  const matching = records.find((item) => item.routineId === routine.id && item.routineDayId === day.id && item.scheduledDate === today);
  if (getDayAvailability(day, today, today, matching?.status === 'completed') !== 'available') {
    throw new Error('O treino de hoje já foi concluído.');
  }
  const active = records.find((item) => item.status === 'in_progress');
  if (active && active.id !== matching?.id) throw new Error('Já existe outro treino em andamento.');
  if (matching?.status === 'in_progress') return { session: matching, input: null };
  const input: StartSessionInput = {
    id, userId: user.id, routineId: routine.id, day, workout,
    today, scheduledDate: today, startedAt: now.toISOString(),
  };
  return { input, session: createSession(input) };
}
