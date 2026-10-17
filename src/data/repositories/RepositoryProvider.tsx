import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { Repositories } from './contracts';

const RepositoryContext = createContext<Repositories | null>(null);

export function RepositoryProvider({ repositories, children }: { repositories: Repositories; children: ReactNode }) {
  return <RepositoryContext.Provider value={repositories}>{children}</RepositoryContext.Provider>;
}

export function useRepositories() {
  const repositories = useContext(RepositoryContext);
  if (!repositories) throw new Error('useRepositories requer RepositoryProvider.');
  return repositories;
}
