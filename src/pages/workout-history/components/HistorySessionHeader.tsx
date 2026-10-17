import type { HistoryEntry } from '../../../features/workout/history';
import { historyLabels } from '../../../features/workout/history';
import { formatWeekday, parseLocalDate } from '../../../utils/date';
import { HistoryDetailIcon } from './HistoryDetailIcon';
import { RatingFace, options as ratingOptions } from '../../workout-review/components/RatingPicker';
import '../history-detail.css';

export function HistorySessionHeader({ entry }: { entry: HistoryEntry }) {
  const rating = entry.session?.review?.rating;
  const option = ratingOptions.find((item) => item.value === rating);
  const date = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseLocalDate(entry.date));
  return <section className="history-session-header" aria-label="Resumo do registro">
    <div className="history-session-heading">
      <p className="history-session-date"><time dateTime={entry.date}>{formatWeekday(entry.date)}, {date}</time></p>
      {entry.sequenceLabel && <p className="history-session-sequence">Treino {entry.sequenceLabel}</p>}
      <h2 className="history-session-name">{entry.name}</h2>
      <p className={`history-session-status history-${entry.status}`}><HistoryDetailIcon name={entry.status === 'completed' ? 'check' : entry.status === 'incomplete' ? 'partial' : entry.status === 'rest' ? 'rest' : 'missed'} size={20} />{historyLabels[entry.status]}</p>
    </div>
    {rating && option && <div className="history-session-rating" aria-label={`Avaliação: ${option.label} · ${rating}/5`}>
      <span className="history-session-face" style={{ color: option.color }}><RatingFace value={rating} /></span>
      <p>{option.label} · {rating}/5</p>
    </div>}
  </section>;
}
