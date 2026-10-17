import type { SequencedRoutine } from '../../features/routine/types.ts';
import type { WorkoutSession } from '../../features/workout/types.ts';
import type { Repositories, MutableRoutineRepository } from './contracts.ts';
import { localDocument } from './localStore.ts';
import type { LocalStorageLike } from './localStore.ts';
import { validateStoredRoutines, validateStoredSessions } from './storageValidation.ts';
import { getScheduledWorkoutForDate } from '../../features/routine/schedule.ts';

export function createLocalRoutineRepository(storage: LocalStorageLike, key: string, initial: SequencedRoutine[] = []): MutableRoutineRepository<SequencedRoutine> {
  const document = localDocument(storage, key, validateStoredRoutines, initial);
  return {
    getForUser: async (userId) => document.read().find((item) => item.userId === userId) ?? null,
    save: async (routine) => {
      const routines = document.read();
      const previous = routines.find((item) => item.userId === routine.userId);
      document.write([...routines.filter((item) => item.userId !== routine.userId), { ...structuredClone(routine),
        ...(previous?.recordedDays ? { recordedDays: previous.recordedDays } : {}) }]);
    },
    observeForDate: async (userId, date, mode) => {
      const routines = document.read(); const routine = routines.find((item) => item.userId === userId);
      if (!routine || routine.recordedDays?.some((day) => day.date === date && day.mode === mode)) return;
      const result = getScheduledWorkoutForDate(routine, date);
      if (result.kind !== 'workout' && result.kind !== 'restDay') return;
      const base = { date, mode, routineId: routine.id };
      const day = result.kind === 'restDay' ? { ...base, kind: 'rest' as const }
        : { ...base, kind: 'workout' as const, workoutId: result.workout.id, name: result.workout.name, sequenceLabel: result.sequenceLabel };
      document.write(routines.map((item) => item.userId === userId ? { ...item, recordedDays: [...(item.recordedDays ?? []), day] } : item));
    },
  };
}

export function createLocalSessionRepository(storage: LocalStorageLike, key: string, allowReset = false): Repositories['sessions'] {
  const document = localDocument(storage, key, validateStoredSessions, []);
  function saveImmediately(session: WorkoutSession) {
    const sessions = document.read();
    const previous = sessions.find((item) => item.id === session.id);
    if (previous && (previous.userId !== session.userId || previous.routineId !== session.routineId
      || previous.scheduledDate !== session.scheduledDate || previous.startedAt !== session.startedAt
      || previous.routineDayId !== session.routineDayId || previous.sequenceLabel !== session.sequenceLabel || JSON.stringify(previous.prescription) !== JSON.stringify(session.prescription)
      || (previous.status === 'completed' && session.status !== 'completed'))) throw new Error('A sessão salva não pode ter sua data, snapshot ou conclusão substituídos.');
    document.write([...sessions.filter((item) => item.id !== session.id), structuredClone(session)]);
  }
  return {
    listForUser: async (userId) => document.read().filter((item) => item.userId === userId),
    getById: async (id) => document.read().find((item) => item.id === id) ?? null,
    saveImmediately,
    save: async (session) => saveImmediately(session),
    ...(allowReset ? { resetForDate: async (userId: string, routineId: string, date: string) => {
      document.write(document.read().filter((item) => !(item.userId === userId && item.routineId === routineId && item.scheduledDate === date)));
    } } : {}),
  };
}
