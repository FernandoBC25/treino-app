import type { ExerciseSummaryItem } from '../../../features/workout/summary';
import { formatPrescription } from '../../../features/workout/summary';
import { Icon } from '../../../components/ui/Icon';

export function ExerciseSummaryCard({ item }: { item: ExerciseSummaryItem }) {
  return <li className="exercise-summary-card" data-state={item.status}>
    {item.exercise.image ? <img src={item.exercise.image.src} alt={item.exercise.image.alt} /> : <Icon name="dumbbell" className="exercise-image-fallback" />}
    <div><h3>{item.exercise.name}</h3><p>{formatPrescription(item.prescription)}</p></div>
  </li>;
}
