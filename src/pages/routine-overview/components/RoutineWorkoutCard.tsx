import type { WorkoutTemplate } from '../../../features/routine/types';
import { sequenceLabel } from '../../../features/routine/schedule';
import { muscleGroupLabels } from '../../../features/routine/editing';
import { getMuscleGroupAsset } from '../../../features/routine/muscleGroupAssets';
import { Icon } from '../../../components/ui/Icon';

export function RoutineWorkoutCard({ workout, index, total, disabled, onMove, onRemove, onPending }: {
  workout: WorkoutTemplate<'custom'>; index: number; total: number; disabled: boolean;
  onMove: (direction: -1 | 1) => void; onRemove: () => void; onPending: () => void;
}) {
  const label = sequenceLabel(index);
  const image = getMuscleGroupAsset(workout.muscleGroups[0] ?? 'other');
  return <li className="routine-workout">
    <div className="routine-workout-main">
      <span className="routine-letter">{label}</span><img src={image.src} alt={image.alt} />
      <div className="routine-workout-copy"><h3>{workout.name}</h3>
        {workout.muscleGroups.length > 0 && <p className="routine-groups">{workout.muscleGroups.map((group) => muscleGroupLabels[group]).join(' · ')}</p>}
        <p><Icon name="dumbbell" />{workout.exercises.length} {workout.exercises.length === 1 ? 'exercício' : 'exercícios'}</p>
        <p><Icon name="cardio" />{workout.cardio ? 'Cardio · ' + workout.cardio.targetMinutes + ' min' : 'Sem cardio'}</p>
      </div>
      <div className="routine-card-links"><button type="button" aria-label={'Editar treino ' + label} onClick={onPending}><Icon name="edit" /></button><button type="button" aria-label={'Ver detalhes do treino ' + label} onClick={onPending}><Icon name="next" /></button></div>
    </div>
    <div className="routine-order-controls"><button type="button" disabled={disabled || index === 0} aria-label={'Subir treino ' + label} onClick={() => onMove(-1)}>↑ Subir</button><button type="button" disabled={disabled || index === total - 1} aria-label={'Descer treino ' + label} onClick={() => onMove(1)}>↓ Descer</button><button type="button" disabled={disabled} aria-label={'Excluir treino ' + label} onClick={onRemove}>Excluir</button></div>
  </li>;
}

