import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useRoutineOverview } from '../../features/routine/RoutineDraftProvider';
import type { WorkoutTemplate } from '../../features/routine/types';
import { moveExercise, removeExercise, replaceWorkout, workoutEditError } from '../../features/routine/workoutEditing';
import { removeWorkout } from '../../features/routine/editing';
import { sequenceLabel } from '../../features/routine/schedule';

export function useWorkoutEditor() {
  const model = useRoutineOverview(); const { workoutId } = useParams(); const navigate = useNavigate();
  const index = model.routine?.sequence.findIndex((item) => item.id === workoutId) ?? -1;
  const source = index >= 0 ? model.routine!.sequence[index] : undefined;
  const [draft, setDraft] = useState<WorkoutTemplate<'custom'> | null>(null);
  const [error, setError] = useState(''); const [message, setMessage] = useState('');
  useEffect(() => { setDraft(source ? structuredClone(source) : null); setError(''); setMessage(''); }, [source]);
  function change(update: (current: WorkoutTemplate<'custom'>) => WorkoutTemplate<'custom'>) {
    if (model.saving) return;
    setDraft((current) => current ? update(current) : current); setError(''); setMessage('');
  }
  async function save() {
    if (!draft || !model.routine || model.saving) return;
    const problem = workoutEditError(draft);
    if (problem) { setError(problem); return; }
    const next = replaceWorkout(model.routine, { ...draft, name: draft.name.trim() });
    if (await model.persist(next)) navigate('/rotina');
  }
  async function remove() {
    if (!draft || !model.routine || model.saving) return;
    if (await model.persist(removeWorkout(model.routine, draft.id))) navigate('/rotina');
  }
  return { draft, label: index >= 0 ? sequenceLabel(index) : '', loading: model.loading, saving: model.saving,
    error: error || model.error, message, change, save, remove,
    move: (id: string, direction: -1 | 1) => change((value) => moveExercise(value, id, direction)),
    removeExercise: (id: string) => change((value) => removeExercise(value, id)),
    addExercise: () => navigate('/rotina/treinos/' + encodeURIComponent(workoutId ?? '') + '/exercicios/novo') };
}
