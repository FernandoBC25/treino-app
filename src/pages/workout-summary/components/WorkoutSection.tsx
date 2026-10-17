import type { ExerciseSummaryGroup } from '../../../features/workout/summary';
import { ExerciseSummaryCard } from './ExerciseSummaryCard';

export function WorkoutSection({ group }: { group: ExerciseSummaryGroup }) {
  const heading = `group-${group.key}`;
  return <section className="summary-section" aria-labelledby={heading}>
    <h2 id={heading}>{group.name}</h2>
    <ul className="exercise-summary-list">{group.items.map((item) => <ExerciseSummaryCard key={item.prescription.id} item={item} />)}</ul>
  </section>;
}
