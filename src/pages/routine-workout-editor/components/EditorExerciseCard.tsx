import type { WorkoutExercise } from '../../../features/routine/types';
import { muscleGroupLabels } from '../../../features/routine/editing';
import { getMuscleGroupAsset } from '../../../features/routine/muscleGroupAssets';
import { Link, useParams } from 'react-router';

export function EditorExerciseCard({ exercise, index, total, disabled, onMove, onRemove }: {
  exercise: WorkoutExercise<'custom'>; index: number; total: number; disabled: boolean;
  onMove: (direction: -1 | 1) => void; onRemove: () => void;
}) {
  const asset = getMuscleGroupAsset(exercise.muscleGroup);
  const { workoutId } = useParams();
  const target = exercise.repetitionTarget;
  return <li className="editor-exercise">
    <span className="routine-letter">{index + 1}</span><img src={asset.src} alt={asset.alt} />
    <Link className="editor-exercise-copy exercise-edit-link" aria-label={'Editar exercício ' + (index + 1) + ': ' + exercise.name} to={'/rotina/treinos/' + encodeURIComponent(workoutId ?? '') + '/exercicios/' + encodeURIComponent(exercise.id) + '/editar'}><span className={'muscle-tag muscle-tag-' + exercise.muscleGroup}>{muscleGroupLabels[exercise.muscleGroup]}</span><h3>{exercise.name}</h3>
      <p>{exercise.sets} {exercise.sets === 1 ? 'série' : 'séries'} • {target.kind === 'fixed' ? target.repetitions : target.min + '–' + target.max} reps</p></Link>
    <div className="exercise-arrows"><button type="button" disabled={disabled || index === 0} aria-label={'Subir exercício ' + exercise.name} onClick={() => onMove(-1)}>⌃</button><button type="button" disabled={disabled || index === total - 1} aria-label={'Descer exercício ' + exercise.name} onClick={() => onMove(1)}>⌄</button></div>
    <button type="button" disabled={disabled} className="exercise-delete" aria-label={'Excluir exercício ' + exercise.name} onClick={onRemove}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 9v9M14 9v9" /></svg></button>
  </li>;
}
