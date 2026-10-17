import { useAppClock } from '../../app/clock/AppClock';
import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { useWorkout } from '../../features/workout/hooks/useWorkout';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import { collectReview, finalizeReview, getReviewDraft } from '../../features/workout/review';
import type { WorkoutReview } from '../../features/workout/types';
import { routePaths } from '../../app/routePaths';

export function useWorkoutReview(sessionId: string) {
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
        if (!stored || stored.userId !== user.id) { setError('Sessão indisponível. Inicie ou retome o treino pelo Resumo.'); return; }
        if (stored.status === 'completed') { navigate(routePaths.home, { replace: true }); return; }
        if (state.currentSessionId && state.currentSessionId !== stored.id) { setError('Retome a sessão atual pelo Resumo.'); return; }
        if (!session) dispatch({ type: 'restore-session', session: stored });
        setLoadedId(sessionId);
      } catch { if (active) setError('Não foi possível carregar a avaliação.'); }
    }
    void load();
    return () => { active = false; };
    // A consulta inicial não deve recarregar a cada edição.
  }, [sessionId, repositories, dispatch, navigate]);
  const ready = loadedId === sessionId && session?.id === state.currentSessionId;
  const draft = session ? getReviewDraft(session) : { rating: null, notes: '' };
  function updateRating(rating: WorkoutReview['rating']) {
    setValidation(null);
    if (ready) dispatch({ type: 'update-review-draft', rating });
  }
  function updateNotes(notes: string) {
    setValidation(null);
    if (ready) dispatch({ type: 'update-review-draft', notes });
  }
  function finish(skipped: boolean) {
    if (!ready || !session) return;
    try {
      const review = skipped ? null : collectReview(session);
      const completedAt = clock.now(timeZone, session?.scheduledDate).toISOString();
      finalizeReview(session, review, completedAt);
      dispatch({ type: 'finalize-review', review, completedAt });
      navigate(routePaths.home, { replace: true });
    } catch (cause) { setValidation(cause instanceof Error ? cause.message : 'Confira a avaliação.'); }
  }
  function back() {
    if (!session) return;
    const last = session.prescription.exercises.at(-1);
    navigate(session.prescription.cardio ? generatePath(routePaths.cardio, { sessionId })
      : last ? generatePath(routePaths.exerciseSession, { sessionId, exerciseId: last.id }) : routePaths.home);
  }
  return { session, ready, error, validation, saveError, draft, updateRating, updateNotes, finish, back };
}

