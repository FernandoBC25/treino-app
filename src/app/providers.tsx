import type { ReactNode } from 'react';
import { RepositoryProvider } from '../data/repositories/RepositoryProvider';
import { mockRepositories } from '../data/repositories/mockRepositories';
import { WorkoutProvider } from '../features/workout/state/WorkoutProvider';
import { AppClockProvider, useAppClock } from './clock/AppClock';
import { createSimulationRepositories } from '../data/repositories/simulationRepositories';
import { browserStorage } from '../data/repositories/localStore';

const simulationRepositories = import.meta.env.DEV ? createSimulationRepositories(mockRepositories, browserStorage) : null;
function ClockRepositories({ children }: { children: ReactNode }) {
  const clock = useAppClock();
  const simulated = import.meta.env.DEV && Boolean(clock.simulation?.active);
  const repositories = simulated && simulationRepositories ? simulationRepositories : mockRepositories;
  return <RepositoryProvider repositories={repositories}>
    <WorkoutProvider key={simulated ? `simulation-${clock.simulation!.date}` : 'device'}>{children}</WorkoutProvider>
  </RepositoryProvider>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AppClockProvider><ClockRepositories>{children}</ClockRepositories></AppClockProvider>
  );
}
