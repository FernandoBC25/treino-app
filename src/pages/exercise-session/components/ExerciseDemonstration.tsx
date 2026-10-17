import type { Exercise, ExerciseSource, WorkoutExercise } from '../../../features/routine/types';
import { Icon } from '../../../components/ui/Icon';

export function ExerciseDemonstration({ exercise, prescription }: { exercise: Exercise; prescription: WorkoutExercise<ExerciseSource> }) {
  return <section className="exercise-demonstration" aria-labelledby="exercise-title">
    <h1 id="exercise-title">{exercise.name}</h1>
    <p className="exercise-muscle">{exercise.muscleGroups[0]}</p>
    {exercise.image && <img className="exercise-demonstration-image" src={exercise.image.src} alt={exercise.image.alt} />}
    {exercise.instructions && <div className="exercise-instructions"><Icon name="info" /><p>{exercise.instructions}</p></div>}
    {'notes' in prescription && prescription.notes && <div className="exercise-instructions"><Icon name="info" /><div><strong>Observação</strong><p>{prescription.notes}</p></div></div>}
  </section>;
}
