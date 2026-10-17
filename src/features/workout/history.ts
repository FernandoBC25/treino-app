import type { SequencedRoutine } from '../routine/types.ts';
import type { WorkoutSession } from './types.ts';
import { hasExecutionStarted } from './sessionProgress.ts';

export type HistoryStatus = 'completed' | 'incomplete' | 'missed' | 'rest';
export interface HistoryEntry {
  id: string; date: string; name: string; status: HistoryStatus; sequenceLabel?: string; session?: WorkoutSession;
}
export const historyLabels = { completed: 'Concluído', incomplete: 'Incompleto', missed: 'Não realizado', rest: 'Descanso' } as const;

/** Sessões são evidência primária; ausência de sessão só é classificada com programação observada. */
export function buildWorkoutHistory(routine: SequencedRoutine | null, sessions: WorkoutSession[], userId: string, today: string, mode: 'real' | 'simulation'): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  const datesWithSession = new Set<string>();
  for (const session of sessions) {
    if (session.userId !== userId || session.scheduledDate > today || (routine && session.routineId === routine.id && session.scheduledDate < routine.startDate)) continue;
    datesWithSession.add(session.scheduledDate);
    entries.push({ id: `sessao-${session.id}`, date: session.scheduledDate, name: session.prescription.name,
      status: session.status === 'completed' ? 'completed' : hasExecutionStarted(session) ? 'incomplete' : 'missed',
      sequenceLabel: session.sequenceLabel, session });
  }
  for (const day of routine?.recordedDays ?? []) {
    if (day.mode !== mode || day.date > today || datesWithSession.has(day.date) || (day.routineId === routine?.id && day.date < routine.startDate)) continue;
    entries.push({ id: `dia-${day.mode}-${day.date}`, date: day.date, status: day.kind === 'rest' ? 'rest' : 'missed',
      name: day.kind === 'rest' ? 'Dia de descanso' : day.name, sequenceLabel: day.kind === 'workout' ? day.sequenceLabel : undefined });
  }
  return entries.sort((left, right) => right.date.localeCompare(left.date) || left.id.localeCompare(right.id));
}
