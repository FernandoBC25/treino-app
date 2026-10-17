import { useEffect, useRef, useState } from 'react';
import { useRepositories } from '../../data/repositories/RepositoryProvider';
import type { SequencedRoutine, Weekday } from './types';
import { appendWorkout, createRoutineDraft, moveWorkout, removeWorkout, toggleRoutineDay } from './editing';
import { validateSequencedRoutine } from './validation';
import { useToday } from './hooks/useToday';
import { getRoutinePreview } from './schedulePreview';

export function useRoutineDraft() {
  const repositories = useRepositories();
  const [routine, setRoutine] = useState<SequencedRoutine | null>(null);
  const [owner, setOwner] = useState<{ id: string; timeZone: string } | null>(null);
  const today = useToday(owner?.timeZone);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (!repositories.managedRoutine) throw new Error('Armazenamento da rotina indisponível.');
        const user = await repositories.user.getCurrent();
        const stored = await repositories.managedRoutine.getForUser(user.id);
        if (active) { setOwner(user); setRoutine(stored); }
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar sua rotina.'); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [repositories]);
  function change(update: (routine: SequencedRoutine) => SequencedRoutine) {
    if (busy.current) return;
    setError(null); setMessage(null);
    setRoutine((current) => current ? update(current) : current);
  }
  function add() {
    if (!owner || !today || busy.current) return;
    setError(null); setMessage(null);
    setRoutine((current) => appendWorkout(current ?? createRoutineDraft(owner.id, today, crypto.randomUUID()), crypto.randomUUID()));
  }
  async function save() {
    if (busy.current) return;
    setError(null); setMessage(null);
    if (!routine) { setError('Crie sua rotina antes de salvar.'); return; }
    await persist(routine);
  }
  async function persist(next: SequencedRoutine): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true; setSaving(true); setError(null); setMessage(null);
    try {
      validateSequencedRoutine(next);
      if (!repositories.managedRoutine) throw new Error('Armazenamento indisponível.');
      await repositories.managedRoutine.save(next);
      setRoutine(structuredClone(next));
      setMessage(next.days.some((day) => day.kind === 'workout') && next.sequence.length
        ? 'Rotina salva com sucesso.' : 'Configuração salva. Sua rotina ainda está incompleta.');
      return true;
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar sua rotina. Tente novamente.'); return false; }
    finally { busy.current = false; setSaving(false); }
  }
  const preview = today ? getRoutinePreview(routine, today) : [];
  return { routine, loading, error, message, saving, add, save, persist, preview,
    move: (id: string, direction: -1 | 1) => change((value) => moveWorkout(value, id, direction)),
    remove: (id: string) => change((value) => removeWorkout(value, id)),
    toggle: (weekday: Weekday) => change((value) => toggleRoutineDay(value, weekday)),
    pendingFeature: () => setMessage('Em desenvolvimento.') };
}

