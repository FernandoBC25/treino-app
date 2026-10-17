import { createContext, useState, useSyncExternalStore } from 'react';
import type { Dispatch, ReactNode } from 'react';
import type { WorkoutState } from '../types';
import { createWorkoutStore } from './workoutStore';
import type { WorkoutAction } from './workoutReducer';
import { useRepositories } from '../../../data/repositories/RepositoryProvider';

export const WorkoutContext = createContext<{
  state: WorkoutState;
  dispatch: Dispatch<WorkoutAction>;
  saveError: string | null;
  resetToday: (userId: string, routineId: string, date: string) => Promise<void>;
} | null>(null);

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const repositories = useRepositories();
  const [store] = useState(() => createWorkoutStore(repositories.sessions));
  const { state, saveError } = useSyncExternalStore(store.subscribe, store.getSnapshot);
  async function resetToday(userId: string, routineId: string, date: string) {
    if (!import.meta.env.DEV) throw new Error('Reset indisponível.');
    await store.reset(userId, routineId, date);
  }
  return <WorkoutContext.Provider value={{ state, dispatch: store.dispatch, saveError, resetToday }}>{children}</WorkoutContext.Provider>;
}
