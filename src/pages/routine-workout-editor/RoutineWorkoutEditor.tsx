import { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { getMuscleGroupAsset } from '../../features/routine/muscleGroupAssets';
import { muscleGroupLabels } from '../../features/routine/editing';
import { useWorkoutEditorDraft } from './WorkoutEditorProvider';
import { EditorExerciseCard } from './components/EditorExerciseCard';
import { WorkoutIdentityDialog } from './components/WorkoutIdentityDialog';
import '../routine-overview/routine.css';
import './editor.css';

export function RoutineWorkoutEditor() {
  const model = useWorkoutEditorDraft(); const [identityOpen, setIdentityOpen] = useState(false);
  const workout = model.draft;
  const asset = getMuscleGroupAsset(workout?.muscleGroups[0] ?? 'other');
  return <main className="routine-page workout-editor">
    <header className="routine-overview-header"><Link to="/rotina" aria-label="Voltar para Minha rotina"><Icon name="back" /></Link><div><h1>Editar Treino {model.label}</h1></div></header>
    {model.loading ? <p role="status">Carregando treino…</p> : !workout ? <p role="status">Treino não encontrado. Volte para Minha rotina.</p> : <>
      <fieldset disabled={model.saving} className="editor-fields">
        <section className="editor-identity"><div className="editor-identity-main"><span className="routine-letter">{model.label}</span><img src={asset.src} alt={asset.alt} /><h2>{workout.name}</h2><button type="button" aria-label="Editar nome e grupos" onClick={() => setIdentityOpen(true)}><Icon name="edit" /></button></div>
          <p>Grupos musculares</p><div className="editor-group-chips">{workout.muscleGroups.map((group) => <button type="button" key={group} aria-label={'Remover grupo ' + muscleGroupLabels[group]} onClick={() => model.change((value) => ({ ...value, muscleGroups: value.muscleGroups.filter((item) => item !== group) }))}>{muscleGroupLabels[group]} <span aria-hidden="true">×</span></button>)}<button type="button" onClick={() => setIdentityOpen(true)}>＋ Adicionar</button></div>
        </section>
        <section aria-labelledby="editor-exercises"><div className="editor-section-heading"><h2 id="editor-exercises"><Icon name="settings" />Exercícios <span>({workout.exercises.length})</span></h2><button type="button" onClick={model.addExercise}>＋ Adicionar exercício</button></div>
          {workout.exercises.length ? <ol className="editor-exercises">{workout.exercises.map((exercise, index) => <EditorExerciseCard key={exercise.id} exercise={exercise} index={index} total={workout.exercises.length} disabled={model.saving} onMove={(direction) => model.move(exercise.id, direction)} onRemove={() => model.removeExercise(exercise.id)} />)}</ol> : <p className="routine-empty">Este treino ainda não possui exercícios.</p>}
        </section>
        <section className="editor-cardio" aria-labelledby="editor-cardio-title"><div className="editor-section-heading"><h2 id="editor-cardio-title"><Icon name="cardio" />Cardio (opcional)</h2><button type="button" role="switch" aria-checked={Boolean(workout.cardio)} aria-label="Habilitar cardio" className="cardio-switch" onClick={() => model.change((value) => ({ ...value, cardio: value.cardio ? null : { activity: 'Cardio', targetMinutes: 30 } }))}><span /></button></div>
          {workout.cardio && <label className="editor-field">Duração planejada <span className="editor-duration"><Icon name="clock" /><input type="number" inputMode="decimal" min="0.1" step="any" value={Number.isNaN(workout.cardio.targetMinutes) ? '' : workout.cardio.targetMinutes} onChange={(event) => model.change((value) => ({ ...value, cardio: value.cardio ? { ...value.cardio, targetMinutes: event.target.value === '' ? NaN : Number(event.target.value) } : null }))} /><span>minutos</span></span></label>}
          <p className="editor-cardio-note"><Icon name="info" />A duração do cardio é uma meta. Durante o treino você poderá ajustar conforme necessário.</p>
        </section>
      </fieldset>
      {model.message && <p className="routine-message" role="status">{model.message}</p>}
      <p className="editor-save-note">As alterações são gravadas ao salvar. Voltar descarta a edição deste treino. Salvar também grava os ajustes pendentes da rotina.</p>
      <button type="button" className="routine-save" disabled={model.saving} onClick={() => { void model.save(); }}>{model.saving ? 'Salvando…' : 'Salvar treino ' + model.label}</button>
      <button type="button" className="editor-delete-workout" disabled={model.saving} onClick={() => { void model.remove(); }}>Excluir treino</button>
      {identityOpen && <WorkoutIdentityDialog workout={workout} onSave={(name, muscleGroups) => model.change((value) => ({ ...value, name, muscleGroups }))} onClose={() => setIdentityOpen(false)} />}
    </>}
    {model.error && <p className="routine-error" role="alert">{model.error}</p>}
  </main>;
}
