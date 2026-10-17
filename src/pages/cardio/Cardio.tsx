import { generatePath, Link, Navigate, useParams } from 'react-router';
import { routePaths } from '../../app/routePaths';
import { Icon } from '../../components/ui/Icon';
import { useCardioSession } from './useCardioSession';
import { CardioHeader } from './components/CardioHeader';
import { CardioPlan } from './components/CardioPlan';
import { CardioField } from './components/CardioField';
import './cardio.css';

export function Cardio() {
  const { sessionId = '' } = useParams();
  const cardio = useCardioSession(sessionId);
  if (cardio.error) return <main className="cardio-page"><Link to="/">Voltar para Home</Link><p role="alert">{cardio.error}</p></main>;
  if (!cardio.ready || !cardio.session) return <main className="cardio-page"><p role="status">Carregando cardio…</p></main>;
  const session = cardio.session;
  if (!session.prescription.cardio) return <Navigate to={generatePath(routePaths.workoutReview, { sessionId })} replace />;
  return <main className="cardio-page">
    <CardioHeader session={session} onBack={cardio.back} />
    <CardioPlan plan={session.prescription.cardio} />
    <form noValidate onSubmit={(event) => { event.preventDefault(); cardio.finish(false); }}>
      <h2>Registro</h2>
      <CardioField id="cardio-minutes" label="Tempo realizado" icon="clock" unit="min" value={cardio.draft.minutes} onChange={(value) => cardio.update('minutes', value)} />
      <CardioField id="cardio-speed" label="Velocidade" optional icon="speed" unit="km/h" value={cardio.draft.speedKmh} onChange={(value) => cardio.update('speedKmh', value)} />
      <CardioField id="cardio-incline" label="Inclinação" optional icon="incline" unit="%" value={cardio.draft.inclinePercent} onChange={(value) => cardio.update('inclinePercent', value)} />
      {cardio.validation && <p className="cardio-message" role="alert">{cardio.validation}</p>}
      {cardio.saveError && <p className="cardio-message" role="alert">{cardio.saveError}</p>}
      <button className="cardio-complete" type="submit"><Icon name="check" />Concluir cardio</button>
      <button className="cardio-skip" type="button" onClick={() => cardio.finish(true)}>Não realizar hoje</button>
    </form>
  </main>;
}

