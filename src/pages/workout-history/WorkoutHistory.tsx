import { Link } from 'react-router';
import { Icon } from '../../components/ui/Icon';
import { useWorkoutHistory } from './useWorkoutHistory';
import { HistoryDayCard } from './components/HistoryDayCard';
import './history.css';

export function WorkoutHistory() {
  const { data, entries, error } = useWorkoutHistory();
  return <main className="history-page"><header className="history-header"><Link to="/" aria-label="Voltar para Home"><Icon name="back" /></Link><h1>Histórico de treinos</h1></header>
    {error ? <p role="alert">{error}</p> : !data ? <p role="status">Carregando histórico…</p> : <>
      {entries.length ? <ol className="history-list" aria-label="Dias registrados, mais recentes primeiro">{entries.map((entry) => <HistoryDayCard key={entry.id} entry={entry} />)}</ol> : <p>Ainda não há dias registrados neste histórico.</p>}
      <p className="history-evidence-note">Exibimos sessões e dias com programação registrada. Dias antigos sem registro confiável não são classificados.</p>
    </>}
  </main>;
}
