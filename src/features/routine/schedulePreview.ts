import type { LocalDate, SequencedRoutine } from './types.ts';
import { getScheduledWorkoutForDate } from './schedule.ts';
import { addDays } from '../../utils/date.ts';

/** Apenas enumera datas: toda decisão de treino/descanso pertence ao resolver oficial. */
export function getRoutinePreview(routine: SequencedRoutine | null, today: LocalDate, count = 3) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 31) throw new Error('Quantidade de datas inválida.');
  return Array.from({ length: count }, (_, index) => getScheduledWorkoutForDate(routine, addDays(today, index)));
}
