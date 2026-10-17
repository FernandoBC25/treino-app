import type { MutableRoutineRepository } from './contracts.ts';
import type { SequencedRoutine } from '../../features/routine/types.ts';
import { validateSequencedRoutine } from '../../features/routine/validation.ts';

/** Repository em memória opt-in; não é registrado nos providers das cinco telas. */
export function createSequencedRoutineRepository(initial: SequencedRoutine[] = []): MutableRoutineRepository<SequencedRoutine> {
  const routines = new Map<string, SequencedRoutine>();
  for (const routine of initial) {
    validateSequencedRoutine(routine);
    if (routines.has(routine.userId)) throw new Error('Somente uma rotina por usuário neste MVP.');
    routines.set(routine.userId, structuredClone(routine));
  }
  return {
    getForUser: async (userId) => structuredClone(routines.get(userId) ?? null),
    save: async (routine) => {
      validateSequencedRoutine(routine);
      routines.set(routine.userId, structuredClone(routine));
    },
  };
}

