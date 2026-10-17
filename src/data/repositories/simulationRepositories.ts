import type { Repositories } from './contracts.ts';
import { createSessionRepository } from './sessionRepository.ts';
import { createLocalSessionRepository } from './localRepositories.ts';
import type { LocalStorageLike } from './localStore.ts';
import { localKeys } from './localStore.ts';

/** Compartilha configuração, mas nunca lê/escreve sessões do armazenamento real. */
export function createSimulationRepositories(real: Repositories, storage?: LocalStorageLike): Repositories {
  return { ...real, sessions: storage ? createLocalSessionRepository(storage, localKeys.simulatedSessions, true) : createSessionRepository([], true) };
}
