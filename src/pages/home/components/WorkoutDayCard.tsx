import type { ManagedTimelineItem } from '../../../features/workout/routineIntegration';
import type { SequenceStatus } from '../../../features/routine/sequence';
import { formatWeekday } from '../../../utils/date';
import { getMuscleGroupAsset } from '../../../features/routine/muscleGroupAssets';
import type { MuscleGroup } from '../../../features/routine/types';
import { Icon } from '../../../components/ui/Icon';
import type { IconName } from '../../../components/ui/Icon';

const statusLabels: Record<SequenceStatus, string> = {
  completed: 'Concluído', partial: 'Parcialmente realizado', missed: 'Não realizado',
  current: 'Treino de hoje', locked: 'Bloqueado', rest: 'Descanso',
};
const statusIcons: Record<Exclude<SequenceStatus, 'current'>, IconName> = {
  completed: 'check', partial: 'partial', missed: 'missed', locked: 'lock', rest: 'rest',
};

export function WorkoutDayCard({ item, onStart, starting }: { item: ManagedTimelineItem; onStart: () => void; starting: boolean }) {
  const isToday = item.position === 'today';
  const image = item.status !== 'rest' && item.workout ? getMuscleGroupAsset(item.workout.muscleGroups[0] as MuscleGroup ?? 'other') : null;
  return (
    <li className={`routine-step step-${item.status}${isToday ? ' step-today' : ''}`}>
      <span className="path-marker" aria-hidden="true">
        {item.status === 'current' ? <span className="current-marker-dot" /> : <Icon name={statusIcons[item.status]} />}
      </span>
      <article className="workout-day-card" aria-label={`${formatWeekday(item.date)}, ${statusLabels[item.status]}`} aria-current={isToday ? 'date' : undefined}>
        <div className="day-card-top">
          <div className="day-card-copy">
            <p className="day-card-weekday">{formatWeekday(item.date)}, {item.date.slice(5).split('-').reverse().join('/')}</p>
            {item.label && <p className="day-card-sequence">Treino {item.label}</p>}
            <h2>{item.status === 'rest' ? 'Dia de descanso' : item.workout?.name ?? 'Treino indisponível'}</h2>
            {['completed', 'partial', 'missed'].includes(item.status) && <p className="day-card-status">{statusLabels[item.status]}</p>}
            {isToday && item.status === 'rest' && <p className="day-card-status">Recupere-se para o próximo treino.</p>}
            {isToday && item.workout?.exercises.length === 0 && <p className="day-card-status">Adicione exercícios em Minha rotina para começar.</p>}
          </div>
          {image && <img className="day-card-image" src={image.src} alt={image.alt} />}
          {item.status === 'rest' && <Icon name="rest" className="day-card-rest-image" />}
        </div>
        {item.canStart && item.workout && (
          <button type="button" className="start-workout-button" disabled={starting} onClick={onStart}>
            <Icon name="play" /> {starting ? 'Abrindo…' : item.executionStarted ? 'Continuar treino' : 'Iniciar treino'}
          </button>
        )}
      </article>
    </li>
  );
}
