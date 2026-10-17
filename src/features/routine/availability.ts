import type { LocalDate, RoutineDay } from './types.ts';
import { parseLocalDate, weekdayOf } from '../../utils/date.ts';

export type DayAvailability = 'rest' | 'locked' | 'available' | 'completed' | 'expired';

/** Política inicial: apenas a ocorrência de hoje pode iniciar um treino. */
export function getDayAvailability(
  day: RoutineDay,
  scheduledDate: LocalDate,
  today: LocalDate,
  completed = false,
): DayAvailability {
  parseLocalDate(today);
  if (weekdayOf(scheduledDate) !== day.weekday) throw new Error('Data não corresponde ao dia da rotina.');
  if (day.kind === 'rest') return 'rest';
  if (scheduledDate > today) return 'locked';
  if (completed) return 'completed';
  if (scheduledDate < today) return 'expired';
  return 'available';
}
