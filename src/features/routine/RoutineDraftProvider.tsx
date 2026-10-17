import { createContext, useContext, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import { useRoutineDraft } from './useRoutineDraft';

const RoutineDraftContext = createContext<ReturnType<typeof useRoutineDraft> | null>(null);

export function RoutineDraftProvider({ children }: { children?: ReactNode }) {
  const model = useRoutineDraft();
  return <RoutineDraftContext.Provider value={model}>{children ?? <Outlet />}</RoutineDraftContext.Provider>;
}

export function useRoutineOverview() {
  const model = useContext(RoutineDraftContext);
  if (!model) throw new Error('Editor deve estar dentro do módulo de rotina.');
  return model;
}
