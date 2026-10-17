import { useAppClock } from '../../app/clock/AppClock';
import { useEffect, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import type { Exercise } from '../../features/routine/types';
import type { WorkoutSession } from '../../features/workout/types';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import { useWorkout } from '../../features/workout/hooks/useWorkout';
import { collectExerciseSets, nextExerciseStep, selectLastExerciseHistory } from '../../features/workout/execution';
import { routePaths } from '../../app/routePaths';
import { presentExercise } from '../../features/workout/customPresentation';

export function useExerciseExecution(sessionId: string, exerciseId: string) {
  const repositories = useRepositories();
  const clock = useAppClock();
  const [timeZone, setTimeZone] = useState('UTC');
  const { state, dispatch, saveError } = useWorkout();
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState<{ id: string; catalog: Exercise[]; history: WorkoutSession[] } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [validation, setValidation] = useState<string | null>(null);
  const session = state.sessions.find((item) => item.id === sessionId) ?? null;
  useEffect(() => {
    let active = true;
    setLoadError(null);
    async function load() {
      try {
        const user = await repositories.user.getCurrent();
        if (active) setTimeZone(user.timeZone);
        const [history, stored] = await Promise.all([repositories.sessions.listForUser(user.id), repositories.sessions.getById(sessionId)]);
        const snapshot = session ?? stored;
        const catalog = snapshot?.prescription.exercises.some((item) => 'exerciseId' in item)
          ? await repositories.exercises.list() : [];
        if (!active) return;
        if ((!session && !stored) || (session ?? stored)?.userId !== user.id) {
          setLoadError('Sessão não encontrada. Inicie o treino pelo Resumo.');
          return;
        }
        if (!session && stored) dispatch({ type: 'restore-session', session: stored });
        setLoaded({ id: sessionId, catalog, history });
      } catch {
        if (active) setLoadError('Não foi possível carregar a sessão.');
      }
    }
    void load();
    return () => { active = false; };
    // A sessão é consultada inicialmente; edições não devem recarregar o catálogo.
  }, [repositories, sessionId, dispatch]);
  const prescription = session?.prescription.exercises.find((item) => item.id === exerciseId) ?? null;
  const index = session?.prescription.exercises.findIndex((item) => item.id === exerciseId) ?? -1;
  const data = loaded?.id === sessionId ? loaded : null;
  const exercise = data && prescription ? presentExercise(prescription, data.catalog) : null;
  useEffect(() => {
    setValidation(null);
    if (session?.status === 'in_progress' && prescription && state.currentSessionId === session.id) {
      dispatch({ type: 'select-exercise', prescriptionId: exerciseId });
    }
  }, [sessionId, exerciseId, Boolean(prescription), state.currentSessionId, dispatch]);
  const history = data && session && exercise ? selectLastExerciseHistory(data.history, session, exercise.id) : null;
  function update(setNumber: number, field: 'loadKg' | 'repetitions', value: string) {
    setValidation(null);
    dispatch({ type: 'update-set-draft', prescriptionId: exerciseId, setNumber, field, value, recordedAt: clock.now(timeZone, session?.scheduledDate).toISOString() });
  }
  function goPrevious() {
    if (!session || index < 1) return;
    const previous = session.prescription.exercises[index - 1].id;
    dispatch({ type: 'select-exercise', prescriptionId: previous });
    navigate(generatePath(routePaths.exerciseSession, { sessionId, exerciseId: previous }));
  }
  function complete() {
    if (!session || session.status !== 'in_progress' || !prescription) return;
    const completedAt = clock.now(timeZone, session?.scheduledDate).toISOString();
    try {
      collectExerciseSets(session, exerciseId, completedAt);
      const step = nextExerciseStep(session, exerciseId);
      dispatch({ type: 'complete-exercise', prescriptionId: exerciseId, completedAt });
      navigate(step.kind === 'exercise'
        ? generatePath(routePaths.exerciseSession, { sessionId, exerciseId: step.exerciseId })
        : generatePath(step.kind === 'cardio' ? routePaths.cardio : routePaths.workoutReview, { sessionId }));
    } catch (error) {
      setValidation(error instanceof Error ? error.message : 'Confira os dados da série.');
    }
  }
  return { session, prescription, exercise, history, index, loaded: Boolean(data), loadError, validation, saveError, update, goPrevious, complete };
}
