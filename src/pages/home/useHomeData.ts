import { useEffect, useRef, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import type { SequencedRoutine, User } from '../../features/routine/types';
import type { WorkoutSession } from '../../features/workout/types';
import { useToday } from '../../features/routine/hooks/useToday';
import { useWorkout } from '../../features/workout/hooks/useWorkout';
import { prepareRoutineStart } from '../../features/workout/routineIntegration';
import { routePaths } from '../../app/routePaths';
import { useAppClock } from '../../app/clock/AppClock';
import { resumeSessionStep } from '../../features/workout/flow';

interface HomeData { user: User; routine: SequencedRoutine | null; sessions: WorkoutSession[] }
export function useHomeData() {
  const repositories = useRepositories(); const { state, dispatch, saveError } = useWorkout(); const navigate = useNavigate();
  const clock = useAppClock();
  const [data, setData] = useState<HomeData | null>(null); const [error, setError] = useState<string | null>(null);
  const [startError, setStartError] = useState(''); const [starting, setStarting] = useState(false); const busy = useRef(false);
  const today = useToday(data?.user.timeZone);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const user = await repositories.user.getCurrent();
        await repositories.managedRoutine?.observeForDate?.(user.id, clock.today(user.timeZone), import.meta.env.DEV && clock.simulation?.active ? 'simulation' : 'real');
        const [routine, sessions] = await Promise.all([repositories.managedRoutine?.getForUser(user.id) ?? null, repositories.sessions.listForUser(user.id)]);
        if (active) setData({ user, routine, sessions });
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar sua rotina.'); }
    }
    void load(); return () => { active = false; };
  }, [repositories, today]);
  const sessions = data ? [...data.sessions.filter((session) => !state.sessions.some((item) => item.id === session.id)), ...state.sessions] : [];
  async function start() {
    if (!data || busy.current) return;
    busy.current = true; setStarting(true); setStartError(''); clock.setLocked(true);
    try {
      const [routine, stored] = await Promise.all([repositories.managedRoutine?.getForUser(data.user.id) ?? null, repositories.sessions.listForUser(data.user.id)]);
      const latest = [...stored.filter((item) => !state.sessions.some((session) => session.id === item.id)), ...state.sessions];
      const session = prepareRoutineStart(data.user, routine, latest, crypto.randomUUID(), clock.now(data.user.timeZone),
        import.meta.env.DEV && Boolean(clock.simulation?.active));
      await repositories.sessions.save(session); dispatch({ type: 'restore-session', session });
      navigate(generatePath(routePaths.sessionSummary, { sessionId: session.id }));
    } catch (cause) { setStartError(cause instanceof Error ? cause.message : 'Não foi possível iniciar o treino.'); }
    finally { busy.current = false; setStarting(false); clock.setLocked(false); }
  }
  async function resume(id: string) {
    if (!data || busy.current) return;
    busy.current = true; setStarting(true); setStartError('');
    try {
      const session = state.sessions.find((item) => item.id === id) ?? await repositories.sessions.getById(id);
      if (!session || session.userId !== data.user.id || session.status !== 'in_progress') throw new Error('Sessão indisponível para continuar.');
      dispatch({ type: 'resume-session', session });
      const step = resumeSessionStep(session);
      navigate(step.kind === 'exercise' ? generatePath(routePaths.exerciseSession, { sessionId: id, exerciseId: step.exerciseId })
        : generatePath(step.kind === 'cardio' ? routePaths.cardio : routePaths.workoutReview, { sessionId: id }));
    } catch (cause) { setStartError(cause instanceof Error ? cause.message : 'Não foi possível retomar.'); }
    finally { busy.current = false; setStarting(false); }
  }
  return { data, sessions, error, saveError, today, start, resume, starting, startError,
    clearResetSessions: () => setData((current) => current && today ? { ...current, sessions: current.sessions.filter((session) => !(session.userId === current.user.id && session.routineId === current.routine?.id && session.scheduledDate === today)) } : current) };
}
