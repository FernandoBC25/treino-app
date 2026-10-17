import type { Exercise, ExerciseSource, WorkoutExercise } from '../routine/types.ts';
import { muscleGroupLabels } from '../routine/editing.ts';
import { getMuscleGroupAsset } from '../routine/muscleGroupAssets.ts';

/** Dados de apresentação derivados do snapshot, sem inferência técnica pelo nome livre. */
export function presentExercise(prescription: WorkoutExercise<ExerciseSource>, catalog: Exercise[] = []): Exercise | null {
  if ('exerciseId' in prescription) return catalog.find((item) => item.id === prescription.exerciseId) ?? null;
  return { id: prescription.id, name: prescription.name, muscleGroups: [muscleGroupLabels[prescription.muscleGroup]],
    image: getMuscleGroupAsset(prescription.muscleGroup) };
}
