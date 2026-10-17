import type { Repositories } from './contracts';
import { mockUser } from '../mocks/user';
import { mockExercises } from '../mocks/exercises';
import { createLocalRoutineRepository, createLocalSessionRepository } from './localRepositories';
import { browserStorage, localKeys } from './localStore';

export function createMockRepositories(): Repositories {
  return {
    managedRoutine: createLocalRoutineRepository(browserStorage, localKeys.routines),
    user: { getCurrent: async () => structuredClone(mockUser) },
    // Apenas compatibilidade de apresentação com sessões antigas de catálogo.
    exercises: { list: async () => structuredClone(mockExercises) },
    sessions: createLocalSessionRepository(browserStorage, localKeys.realSessions, import.meta.env.DEV),
  };
}
export const mockRepositories = createMockRepositories();
