import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { todayInTimeZone } from '../../utils/date';
import { changeSimulation, simulatedInstant } from './simulation';
import type { Simulation } from './simulation';
import { createClockPreferences } from './clockPreferences';
import { browserStorage } from '../../data/repositories/localStore';

interface Clock {
  today: (timeZone: string) => string;
  now: (timeZone: string, sessionDate?: string) => Date;
  simulation?: Simulation;
  locked: boolean;
  setLocked: (locked: boolean) => void;
  change?: (next: Simulation) => void;
}
const ClockContext = createContext<Clock | null>(null);
const ignoreLock = () => {};
function useDeviceTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 60_000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, []);
  return now;
}
function DeviceClock({ children }: { children: ReactNode }) {
  const deviceTime = useDeviceTime();
  return <ClockContext.Provider value={{ today: (zone) => todayInTimeZone(zone, deviceTime), now: () => new Date(),
    locked: false, setLocked: ignoreLock }}>{children}</ClockContext.Provider>;
}
function DevelopmentClock({ children }: { children: ReactNode }) {
  const deviceTime = useDeviceTime();
  const [preferences] = useState(() => createClockPreferences(browserStorage, { active: false, date: todayInTimeZone('America/Sao_Paulo') }));
  const [initial] = useState(() => {
    try { return { value: preferences.read(), error: null }; }
    catch (cause) { return { value: { active: false, date: todayInTimeZone('America/Sao_Paulo') }, error: cause instanceof Error ? cause.message : 'Não foi possível recuperar a data de teste.' }; }
  });
  const [simulation, setSimulation] = useState<Simulation>(initial.value);
  const [locked, updateLocked] = useState(false);
  const lock = useRef(false);
  const setLocked = useCallback((value: boolean) => { lock.current = value; updateLocked(value); }, []);
  if (initial.error) return <main><p role="alert">{initial.error}</p></main>;
  return <ClockContext.Provider value={{ simulation, locked,
    setLocked,
    change: (next) => { const result = changeSimulation(simulation, next, lock.current); preferences.write(result); setSimulation(result); },
    today: (zone) => simulation.active ? simulation.date : todayInTimeZone(zone, deviceTime),
    now: (zone, sessionDate) => simulation.active ? simulatedInstant(sessionDate ?? simulation.date, zone) : new Date(),
  }}>{children}</ClockContext.Provider>;
}
export function AppClockProvider({ children }: { children: ReactNode }) {
  return import.meta.env.DEV ? <DevelopmentClock>{children}</DevelopmentClock> : <DeviceClock>{children}</DeviceClock>;
}
export function useAppClock() {
  const clock = useContext(ClockContext);
  if (!clock) throw new Error('AppClockProvider ausente.');
  return clock;
}
