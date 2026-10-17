import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import type { Exercise, User } from '../../features/routine/types';
import type { WorkoutSession } from '../../features/workout/types';
import { useWorkout } from '../../features/workout/hooks/useWorkout';
import { routePaths } from '../../app/routePaths';
import { resumeSessionStep } from '../../features/workout/flow';

export function useWorkoutSummary(sessionId: string) {
  const repositories = useRepositories(); const { state, dispatch } = useWorkout(); const navigate = useNavigate();
  const [data, setData] = useState<{ user: User; exercises: Exercise[]; session: WorkoutSession } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const current = state.sessions.find((item) => item.id === sessionId);
  useEffect(() => {
    let active = true; setLoadError(null); setData(null);
    async function load() {
      try {
        const user = await repositories.user.getCurrent();
        const session = current ?? await repositories.sessions.getById(sessionId);
        if (!session || session.userId !== user.id) throw new Error('Inicie o treino pela Home para abrir o resumo da sessão.');
        const exercises = session.prescription.exercises.some((item) => 'exerciseId' in item) ? await repositories.exercises.list() : [];
        if (!active) return;
        if (!current && session.status === 'in_progress') dispatch({ type: 'restore-session', session });
        setData({ user, exercises, session });
      } catch (cause) { if (active) setLoadError(cause instanceof Error ? cause.message : 'Não foi possível carregar o treino.'); }
    }
    void load(); return () => { active = false; };
  }, [sessionId, repositories, dispatch]);
  const session = current ?? data?.session;
  function start() {
    if (!session || session.status !== 'in_progress') return;
    const step = resumeSessionStep(session);
    navigate(step.kind === 'exercise' ? generatePath(routePaths.exerciseSession, { sessionId: session.id, exerciseId: step.exerciseId })
      : generatePath(step.kind === 'cardio' ? routePaths.cardio : routePaths.workoutReview, { sessionId: session.id }));
  }
  return { data: data && session ? { ...data, session } : null, loadError, start };
}
