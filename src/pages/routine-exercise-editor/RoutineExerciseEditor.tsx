import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { MuscleGroupPicker } from '../../components/routine/MuscleGroupPicker';
import { useWorkoutEditorDraft } from '../routine-workout-editor/WorkoutEditorProvider';
import type { WorkoutExercise } from '../../features/routine/types';
import { exerciseFormValues, exerciseFormError, exerciseFromForm, exerciseLimits, insertExercise, updateExercise } from '../../features/routine/exerciseEditing';
import { NumberStepper } from './components/NumberStepper';
import '../routine-overview/routine.css';
import '../routine-workout-editor/editor.css';
import './exercise-form.css';

export function RoutineExerciseEditor() {
  const model = useWorkoutEditorDraft(); const { exerciseId, workoutId } = useParams();
  const back = '/rotina/treinos/' + encodeURIComponent(workoutId ?? '');
  if (model.loading) return <main className="routine-page"><p role="status">Carregando exercício…</p></main>;
  const exercise = model.draft?.exercises.find((item) => item.id === exerciseId);
  if (!model.draft || (exerciseId && !exercise)) return <main className="routine-page"><Link to={back}>Voltar para Editar Treino</Link><p role="alert">Treino ou exercício não encontrado.</p></main>;
  return <ExerciseForm key={model.draft.id + ':' + (exerciseId ?? 'new')} exercise={exercise} back={back} />;
}

function ExerciseForm({ exercise, back }: { exercise?: WorkoutExercise<'custom'>; back: string }) {
  const model = useWorkoutEditorDraft(); const navigate = useNavigate();
  const [values, setFormValues] = useState(() => exerciseFormValues(exercise));
  const [error, setError] = useState(''); const submitted = useRef(false);
  function setValues(update: (current: typeof values) => typeof values) {
    setFormValues(update); setError('');
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (submitted.current || model.saving) return;
    const problem = exerciseFormError(values);
    if (problem) { setError(problem); return; }
    const next = exerciseFromForm(values, exercise?.id ?? crypto.randomUUID());
    submitted.current = true;
    model.change((workout) => exercise ? updateExercise(workout, next) : insertExercise(workout, next));
    navigate(back);
  }
  const validBound = (value: string, fallback: number) => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= exerciseLimits.repetitions ? Number(value) : fallback;
  return <main className="routine-page exercise-form-page">
    <header className="routine-overview-header"><Link to={back} aria-label="Voltar para Editar Treino"><Icon name="back" /></Link><div><h1>{exercise ? 'Editar exercício' : 'Adicionar exercício'}</h1></div></header>
    <form onSubmit={submit} noValidate>
      <fieldset disabled={model.saving} className="editor-fields">
        <section aria-labelledby="exercise-group-title"><div className="routine-section-heading"><Icon name="settings" /><div><h2 id="exercise-group-title">Grupo muscular</h2><p>Selecione o grupo muscular principal deste exercício.</p></div></div>
          <MuscleGroupPicker value={values.muscleGroup ? [values.muscleGroup] : []} onChange={(groups) => setValues((current) => ({ ...current, muscleGroup: groups[0] }))} />
        </section>
        <label className="editor-field exercise-name-field">Nome do exercício<input required placeholder="Ex.: Supino reto" value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} /></label>
        <div className="exercise-sets"><h2>Séries</h2><NumberStepper label="Séries" value={values.sets} max={exerciseLimits.sets} onChange={(sets) => setValues((current) => ({ ...current, sets }))} /></div>
        <fieldset className="exercise-repetitions"><legend>Repetições</legend><div className="exercise-reps-grid"><div><span>De</span><NumberStepper label="Repetições mínimas" value={values.minReps} max={validBound(values.maxReps, exerciseLimits.repetitions)} onChange={(minReps) => setValues((current) => ({ ...current, minReps }))} /></div><div><span>Até</span><NumberStepper label="Repetições máximas" value={values.maxReps} min={validBound(values.minReps, 1)} max={exerciseLimits.repetitions} onChange={(maxReps) => setValues((current) => ({ ...current, maxReps }))} /></div></div><p>A meta pode ser fixa: use o mesmo valor nos dois campos.</p></fieldset>
        <label className="editor-field exercise-notes-field">Observações (opcional)<textarea placeholder="Ex.: execução, descanso, ajuste do aparelho..." rows={3} value={values.notes} onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))} /></label>
        {error && <p className="routine-error" role="alert">{error}</p>}
        <button type="submit" className="routine-save">{exercise ? 'Salvar alterações' : 'Adicionar exercício'}</button>
        {exercise && <button type="button" className="editor-delete-workout" onClick={() => { model.removeExercise(exercise.id); navigate(back); }}>Excluir exercício</button>}
      </fieldset>
    </form>
  </main>;
}
