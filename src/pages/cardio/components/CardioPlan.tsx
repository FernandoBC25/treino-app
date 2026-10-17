import { Icon } from '../../../components/ui/Icon';
import type { CardioPrescription } from '../../../features/routine/types';

export function CardioPlan({ plan }: { plan: CardioPrescription }) {
  return <section className="cardio-plan" aria-label="Cardio planejado">
    <h1>Cardio</h1><p className="cardio-activity">{plan.activity}</p>
    {plan.image && <img className="cardio-image" src={plan.image.src} alt={plan.image.alt} />}
    <div className="cardio-goal"><span className="cardio-goal-icon"><Icon name="clock" /></span><div><span>Meta planejada</span><strong>{plan.targetMinutes} min</strong></div></div>
  </section>;
}

