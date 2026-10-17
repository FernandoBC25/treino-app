import { Link, useParams } from 'react-router';
import { HistoryDetailIcon } from './components/HistoryDetailIcon';
import { useWorkoutHistory } from './useWorkoutHistory';
import { SessionHistoryDetails } from './components/SessionHistoryDetails';
import { HistorySessionHeader } from './components/HistorySessionHeader';
import './history.css';
import './history-detail.css';

export function WorkoutHistoryDetail() {
  const { entryId } = useParams(); const { data, entries, error } = useWorkoutHistory(false);
  const entry = entries.find((item) => item.id === entryId);
  return <main className="history-page history-detail-page"><header className="history-header"><Link to="/historico" aria-label="Voltar para Histórico"><HistoryDetailIcon name="back" /></Link><h1>Detalhes do dia</h1></header>
    {error ? <p role="alert">{error}</p> : !data ? <p role="status">Carregando registro…</p> : !entry ? <p>Registro não encontrado no histórico desta data e ambiente.</p> : <>
      <HistorySessionHeader entry={entry} />
      {entry.status === 'rest' ? <p>Não havia treino programado neste dia.</p> : entry.status === 'missed' ? <p>Treino não realizado. Nenhuma execução iniciada nesta data.</p>
        : entry.session && <SessionHistoryDetails session={entry.session} catalog={data.catalog} />}
    </>}
  </main>;
}
