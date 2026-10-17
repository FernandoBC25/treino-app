import type { CardioPrescription } from '../../../features/routine/types';
import { Icon } from '../../../components/ui/Icon';

export function CardioSummaryCard({ cardio }: { cardio: CardioPrescription }) {
  return <section className="summary-section" aria-labelledby="cardio-heading">
    <h2 id="cardio-heading">Cardio</h2>
    <div className="cardio-summary-card"><span className="cardio-summary-icon"><Icon name="cardio" /></span><div><h3>{cardio.activity}</h3><p>{cardio.targetMinutes} minutos</p></div></div>
  </section>;
}
