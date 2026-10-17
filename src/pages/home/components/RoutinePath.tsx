import type { ManagedTimelineItem } from '../../../features/workout/routineIntegration';
import { WorkoutDayCard } from './WorkoutDayCard';

export function RoutinePath({ items, onStart, starting, expanded, onToggle }: { items: ManagedTimelineItem[]; onStart: () => void; starting: boolean; expanded: boolean; onToggle: () => void }) {
  return <><ol id="home-routine-path" className="routine-path" aria-label={expanded ? 'Ontem, hoje e próximos três dias' : 'Ontem, hoje e amanhã'}>{items.map((item) => <WorkoutDayCard key={`${item.day.id}-${item.date}`} item={item} onStart={onStart} starting={starting} />)}</ol>
    {items.length > 0 && <button type="button" className="timeline-toggle" aria-label={expanded ? 'Mostrar menos dias' : 'Mostrar mais dias'} aria-expanded={expanded} aria-controls="home-routine-path" onClick={onToggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={expanded ? 'toggle-arrow-up' : undefined}><path d="m6 9 6 6 6-6" /></svg>
    </button>}</>;
}
