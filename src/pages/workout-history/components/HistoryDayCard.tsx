import { generatePath, Link } from 'react-router';
import { routePaths } from '../../../app/routePaths';
import { Icon } from '../../../components/ui/Icon';
import type { IconName } from '../../../components/ui/Icon';
import type { HistoryEntry, HistoryStatus } from '../../../features/workout/history';
import { historyLabels } from '../../../features/workout/history';
import { formatWeekday } from '../../../utils/date';

const icons: Record<HistoryStatus, IconName> = { completed: 'check', incomplete: 'partial', missed: 'missed', rest: 'rest' };
export function HistoryDayCard({ entry }: { entry: HistoryEntry }) {
  return <li><Link className={`history-day-card history-${entry.status}`} to={generatePath(routePaths.workoutHistoryDetail, { entryId: entry.id })}>
    <time className="history-day-date" dateTime={entry.date}><strong>{entry.date.slice(5).split('-').reverse().join('/')}</strong><span>{formatWeekday(entry.date).slice(0, 3)}.</span></time>
    <span className="history-day-copy"><strong>{entry.name}</strong><span className="history-day-status"><Icon name={icons[entry.status]} />{historyLabels[entry.status]}</span></span>
    <Icon name="next" className="history-day-arrow" />
  </Link></li>;
}
