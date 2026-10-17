import { useEffect, useState } from 'react';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import { useAppClock } from '../../app/clock/AppClock';
import { useToday } from '../../features/routine/hooks/useToday';
import type { User, Exercise, SequencedRoutine } from '../../features/routine/types';
import type { WorkoutSession } from '../../features/workout/types';
import { buildWorkoutHistory } from '../../features/workout/history';

interface HistoryData { routine: SequencedRoutine | null; sessions: WorkoutSession[]; catalog: Exercise[] }
export function useWorkoutHistory(recordToday = true) {
  const repositories = useRepositories(); const clock = useAppClock();
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<HistoryData | null>(null); const [error, setError] = useState('');
  const today = useToday(user?.timeZone);
  const mode = import.meta.env.DEV && clock.simulation?.active ? 'simulation' : 'real';
  useEffect(() => {
    let active = true;
    repositories.user.getCurrent().then((value) => { if (active) setUser(value); }).catch(() => { if (active) setError('Não foi possível carregar o usuário.'); });
    return () => { active = false; };
  }, [repositories]);
  useEffect(() => {
    if (!user || !today) return;
    let active = true; setError(''); setData(null);
    async function load() {
      try {
        if (recordToday) await repositories.managedRoutine?.observeForDate?.(user!.id, today!, mode);
        const [routine, sessions] = await Promise.all([repositories.managedRoutine?.getForUser(user!.id) ?? null, repositories.sessions.listForUser(user!.id)]);
        const catalog = sessions.some((session) => session.prescription.exercises.some((item) => 'exerciseId' in item)) ? await repositories.exercises.list() : [];
        if (active) setData({ routine, sessions, catalog });
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar o histórico.'); }
    }
    void load(); return () => { active = false; };
  }, [repositories, user, today, mode, recordToday]);
  return { data, error, entries: data && user && today ? buildWorkoutHistory(data.routine, data.sessions, user.id, today, mode) : [] };
}
