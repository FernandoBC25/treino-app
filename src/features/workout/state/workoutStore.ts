import type { Repositories } from '../../../data/repositories/contracts.ts';
import { initialWorkoutState, workoutReducer } from './workoutReducer.ts';
import type { WorkoutAction } from './workoutReducer.ts';
import type { WorkoutSession } from '../types.ts';

/** O mesmo reducer; gravação local síncrona no evento, antes do próximo render/F5. */
export function createWorkoutStore(repository: Repositories['sessions']) {
  let snapshot = { state: initialWorkoutState, saveError: null as string | null };
  const saved = new Map<string, WorkoutSession>();
  const listeners = new Set<() => void>();
  let queue = Promise.resolve();
  const notify = () => listeners.forEach((listener) => listener());
  const message = (cause: unknown) => cause instanceof Error ? cause.message : 'Não foi possível salvar os dados no navegador.';
  function dispatch(action: WorkoutAction) {
    const state = workoutReducer(snapshot.state, action);
    let saveError: string | null = null;
    for (const session of state.sessions) {
      if (saved.get(session.id) === session) continue;
      if (repository.saveImmediately) {
        try { repository.saveImmediately(session); saved.set(session.id, session); }
        catch (cause) { saveError = message(cause); }
      } else {
        saved.set(session.id, session);
        queue = queue.then(() => repository.save(session)).catch((cause) => {
          saved.delete(session.id);
          snapshot = { ...snapshot, saveError: message(cause) }; notify();
        });
      }
    }
    snapshot = { state, saveError }; notify();
  }
  return {
    dispatch,
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    reset: async (userId: string, routineId: string, date: string) => {
      await queue;
      if (!repository.resetForDate) throw new Error('Reset indisponível.');
      await repository.resetForDate(userId, routineId, date);
      dispatch({ type: 'reset-date', userId, routineId, date });
    },
  };
}
