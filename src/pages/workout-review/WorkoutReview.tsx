import { generatePath, Link, Navigate, useParams } from 'react-router';
import { routePaths } from '../../app/routePaths';
import { Icon } from '../../components/ui/Icon';
import { selectCanReview } from '../../features/workout/state/selectors';
import { useWorkoutReview } from './useWorkoutReview';
import { ReviewHeader } from './components/ReviewHeader';
import { RatingPicker } from './components/RatingPicker';
import { ReviewComment } from './components/ReviewComment';
import './review.css';

export function WorkoutReview() {
  const { sessionId = '' } = useParams();
  const review = useWorkoutReview(sessionId);
  if (review.error) return <main className="review-page"><Link to="/">Voltar para Home</Link><p role="alert">{review.error}</p></main>;
  if (!review.ready || !review.session) return <main className="review-page"><p role="status">Carregando avaliação…</p></main>;
  const session = review.session;
  if (session.status === 'completed') return <Navigate to={routePaths.home} replace />;
  if (!selectCanReview(session)) {
    const pending = session.prescription.exercises.find((item) => session.exercises.find((execution) => execution.prescriptionId === item.id)?.status !== 'completed');
    return <Navigate replace to={pending ? generatePath(routePaths.exerciseSession, { sessionId, exerciseId: pending.id })
      : generatePath(routePaths.cardio, { sessionId })} />;
  }
  return <main className="review-page">
    <ReviewHeader session={session} onBack={review.back} />
    <section className="review-success"><span className="review-success-circle"><Icon name="check" /></span>
      <h1>Treino concluído!</h1><p>Como foi seu treino hoje?</p></section>
    <form noValidate onSubmit={(event) => { event.preventDefault(); review.finish(false); }}>
      <RatingPicker value={review.draft.rating} onChange={review.updateRating} />
      <ReviewComment value={review.draft.notes} onChange={review.updateNotes} />
      {review.validation && <p role="alert" className="review-message">{review.validation}</p>}
      {review.saveError && <p role="alert" className="review-message">{review.saveError}</p>}
      <button type="submit" className="review-save">Salvar avaliação</button>
      <button type="button" className="review-skip" onClick={() => review.finish(true)}>Agora não</button>
    </form>
  </main>;
}

