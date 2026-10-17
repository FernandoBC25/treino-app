import type { ScheduledWorkout } from '../../../features/routine/schedule';
import { formatWeekday, parseLocalDate } from '../../../utils/date';

function description(entry: ScheduledWorkout): string {
  switch (entry.kind) {
    case 'workout': return 'Treino ' + entry.sequenceLabel + ' · ' + entry.workout.name;
    case 'restDay': return 'Descanso';
    case 'notStarted': return 'Rotina ainda não iniciada';
    case 'noRoutine': return 'Rotina não configurada';
    case 'incompleteRoutine': return 'Configuração incompleta';
  }
}

export function RoutineSchedulePreview({ entries }: { entries: ScheduledWorkout[] }) {
  if (!entries.length) return null;
  return <section className="routine-preview" aria-labelledby="routine-preview-title">
    <h2 id="routine-preview-title">Próximos treinos</h2>
    <p>A prévia acompanha os ajustes acima. A sequência avança nos dias programados, mesmo se você não treinar.</p>
    <ol>{entries.map((entry, index) => <li key={entry.date}>
      <div><strong>{index === 0 ? 'Hoje' : index === 1 ? 'Amanhã' : formatWeekday(entry.date)}</strong><time dateTime={entry.date}>{new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' }).format(parseLocalDate(entry.date))}</time></div>
      <span className={entry.kind === 'workout' ? 'scheduled' : ''}>{description(entry)}</span>
    </li>)}</ol>
  </section>;
}
