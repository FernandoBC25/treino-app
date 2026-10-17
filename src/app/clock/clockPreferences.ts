import { localDocument, localKeys } from '../../data/repositories/localStore.ts';
import type { LocalStorageLike } from '../../data/repositories/localStore.ts';
import type { Simulation } from './simulation.ts';
import { parseLocalDate } from '../../utils/date.ts';

export function createClockPreferences(storage: LocalStorageLike, initial: Simulation) {
  return localDocument(storage, localKeys.clock, (value: unknown): asserts value is Simulation => {
    if (!value || typeof value !== 'object' || !('active' in value) || typeof value.active !== 'boolean'
      || !('date' in value) || typeof value.date !== 'string') throw new Error('Preferência inválida.');
    parseLocalDate(value.date);
  }, initial);
}
