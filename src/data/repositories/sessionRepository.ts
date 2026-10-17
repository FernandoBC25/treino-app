import type { Repositories } from './contracts.ts';
import type { WorkoutSession } from '../../features/workout/types.ts';

export function createSessionRepository(initial: WorkoutSession[] = [], allowReset = false): Repositories['sessions'] {
  const sessions = structuredClone(initial);
  return {
    listForUser: async (userId) => structuredClone(sessions.filter((item) => item.userId === userId)),
    getById: async (id) => structuredClone(sessions.find((item) => item.id === id) ?? null),
    save: async (session) => {
      const index = sessions.findIndex((item) => item.id === session.id);
      if (index < 0) sessions.push(structuredClone(session)); else sessions[index] = structuredClone(session);
    },
    ...(allowReset ? { resetForDate: async (userId: string, routineId: string, date: string) => {
      for (let index = sessions.length - 1; index >= 0; index--) {
        const item = sessions[index];
        if (item.userId === userId && item.routineId === routineId && item.scheduledDate === date) sessions.splice(index, 1);
      }
    } } : {}),
  };
}
