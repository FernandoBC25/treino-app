import { useAppClock } from '../../app/clock/AppClock';
import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { useWorkout } from '../../features/workout/hooks/useWorkout';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import { collectCardioResult, getCardioDraft } from '../../features/workout/cardio';
import type { CardioDraft } from '../../features/workout/types';
import { routePaths } from '../../app/routePaths';

export function useCardioSession(sessionId: string) {
  const { state, dispatch, saveError } = useWorkout();
  const repositories = useRepositories();
  const clock = useAppClock();
  const [timeZone, setTimeZone] = useState('UTC');
  const navigate = useNavigate();
  const [loadedId, setLoadedId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [validation, setValidation] = useState<string | null>(null);
  const session = state.sessions.find((item) => item.id === sessionId) ?? null;
  useEffect(() => {
    let active = true;
    setError(null);
    async function load() {
      try {
        const user = await repositories.user.getCurrent();
        if (active) setTimeZone(user.timeZone);
        const stored = session ?? await repositories.sessions.getById(sessionId);
        if (!active) return;
        if (!stored || stored.userId !== user.id || stored.status !== 'in_progress') {
          setError('Sessão indisponível. Inicie ou retome o treino pelo Resumo.');
          return;
        }
        if (!session) dispatch({ type: 'restore-session', session: stored });
        setLoadedId(sessionId);
      } catch { if (active) setError('Não foi possível carregar o cardio.'); }
    }
    void load();
    return () => { active = false; };
    // A consulta inicial não é repetida a cada edição.
  }, [sessionId, repositories, dispatch]);
  const ready = loadedId === sessionId && session?.id === state.currentSessionId;
  const draft = session ? getCardioDraft(session) : { minutes: '', speedKmh: '', inclinePercent: '' };
  function update(field: keyof CardioDraft, value: string) {
    setValidation(null);
    if (ready) dispatch({ type: 'update-cardio-draft', field, value });
  }
  function finish(skipped: boolean) {
    if (!ready || !session || !session.prescription.cardio) return;
    try {
      const cardio = skipped ? { status: 'skipped' as const } : collectCardioResult(session, clock.now(timeZone, session?.scheduledDate).toISOString());
      dispatch({ type: 'record-cardio', cardio });
      navigate(generatePath(routePaths.workoutReview, { sessionId }));
    } catch (cause) { setValidation(cause instanceof Error ? cause.message : 'Confira os dados do cardio.'); }
  }
  function back() {
    if (!session) return;
    const last = session.prescription.exercises.at(-1);
    navigate(last ? generatePath(routePaths.exerciseSession, { sessionId, exerciseId: last.id })
      : generatePath(routePaths.sessionSummary, { sessionId: session.id }));
  }
  return { session, ready, error, validation, draft, saveError, update, finish, back };
}

