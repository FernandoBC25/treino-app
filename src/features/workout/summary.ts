import type { Exercise, ExerciseSource, WorkoutExercise, WorkoutTemplate } from '../routine/types.ts';
import { presentExercise } from './customPresentation.ts';
import { muscleGroupLabels } from '../routine/editing.ts';
import type { ExerciseExecution } from './types.ts';

export interface ExerciseSummaryItem {
  prescription: WorkoutExercise<ExerciseSource>;
  exercise: Exercise;
  status: ExerciseExecution['status'];
}
export interface ExerciseSummaryGroup { key: string; name: string; items: ExerciseSummaryItem[] }

/** Agrupa blocos consecutivos sem alterar a ordem configurada no treino. */
export function buildExerciseGroups(workout: WorkoutTemplate<ExerciseSource>, catalog: Exercise[], executions: ExerciseExecution[] = []): ExerciseSummaryGroup[] {
  const groups: ExerciseSummaryGroup[] = [];
  for (const prescription of workout.exercises) {
    const exercise = presentExercise(prescription, catalog);
    if (!exercise) throw new Error('Um exercício da prescrição não foi encontrado.');
    const name = 'name' in prescription ? muscleGroupLabels[prescription.muscleGroup] : prescription.muscleGroup ?? exercise.muscleGroups[0] ?? 'Exercícios';
    if (groups.at(-1)?.name !== name) groups.push({ key: prescription.id, name, items: [] });
    groups.at(-1)!.items.push({
      prescription, exercise,
      status: executions.find((item) => item.prescriptionId === prescription.id)?.status ?? 'pending',
    });
  }
  return groups;
}

export function formatPrescription(prescription: WorkoutExercise<ExerciseSource>): string {
  const target = prescription.repetitionTarget;
  const repetitions = target.kind === 'fixed' ? `${target.repetitions}` : `${target.min}–${target.max}`;
  return `${prescription.sets} ${prescription.sets === 1 ? 'série' : 'séries'} • ${repetitions} repetições`;
}
