import type { WorkoutSession } from '../../../features/workout/types';
import { HistoryDetailIcon } from './HistoryDetailIcon';
import type { IconName } from '../../../components/ui/Icon';
import { formatHistoryNumber as number } from '../historyFormat';
import '../history-detail.css';

function Metric({ icon, label, value, unit }: { icon: IconName; label: string; value: number; unit: string }) {
  return <div className="history-cardio-metric"><HistoryDetailIcon name={icon} size={20} /><strong>{number(value)} <small>{unit}</small></strong><span>{label}</span></div>;
}
export function HistoryCardioPanel({ session }: { session: WorkoutSession }) {
  const cardio = session.cardio;
  return <section className="history-cardio-section" aria-labelledby="history-cardio"><h2 id="history-cardio" className="history-section-heading"><HistoryDetailIcon name="cardio" />Cardio</h2>
    {cardio.status === 'completed' ? <div className="history-cardio-panel">
      <div className="history-cardio-title"><span><HistoryDetailIcon name="cardio" size={32} /></span><div><h3>{cardio.activity}</h3><p>Cardio registrado neste treino.</p></div></div>
      <div className="history-cardio-metrics">
        <Metric icon="clock" label="Duração registrada" value={cardio.minutes} unit="min" />
        {cardio.speedKmh !== undefined && <Metric icon="speed" label="Velocidade registrada" value={cardio.speedKmh} unit="km/h" />}
        {cardio.inclinePercent !== undefined && <Metric icon="incline" label="Inclinação registrada" value={cardio.inclinePercent} unit="%" />}
      </div>
    </div> : <div className="history-cardio-absence">
      <p>{cardio.status === 'not_applicable' ? 'Cardio não previsto para este treino.' : cardio.status === 'skipped' ? 'Cardio não realizado (opção registrada).' : 'Cardio previsto, mas não concluído.'}</p>
      {session.prescription.cardio && cardio.status !== 'not_applicable' && <p className="history-cardio-planned">Planejado: {session.prescription.cardio.activity} · {number(session.prescription.cardio.targetMinutes)} min</p>}
    </div>}
  </section>;
}
