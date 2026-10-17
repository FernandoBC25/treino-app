import type { MuscleGroup, WorkoutExercise, WorkoutTemplate } from './types.ts';
import { muscleGroups } from './validation.ts';

export const exerciseLimits = { sets: 20, repetitions: 100 } as const;

// Campos do formulário mantêm texto para permitir apagar valores durante a digitação.
export interface ExerciseFormValues {
  muscleGroup: MuscleGroup | null; name: string; sets: string; minReps: string; maxReps: string; notes: string;
}

export function exerciseFormValues(exercise?: WorkoutExercise<'custom'>): ExerciseFormValues {
  const target = exercise?.repetitionTarget;
  return { muscleGroup: exercise?.muscleGroup ?? null, name: exercise?.name ?? '', sets: String(exercise?.sets ?? 3),
    minReps: String(target ? target.kind === 'fixed' ? target.repetitions : target.min : 8),
    maxReps: String(target ? target.kind === 'fixed' ? target.repetitions : target.max : 12), notes: exercise?.notes ?? '' };
}

export function exerciseFormError(values: ExerciseFormValues): string | null {
  const valid = (value: string, max: number) => value.trim() !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= 1 && Number(value) <= max;
  if (!values.muscleGroup || !muscleGroups.includes(values.muscleGroup)) return 'Selecione um grupo muscular.';
  if (!values.name.trim()) return 'Informe o nome do exercício.';
  if (!valid(values.sets, exerciseLimits.sets)) return 'Informe de 1 a 20 séries inteiras.';
  if (!valid(values.minReps, exerciseLimits.repetitions) || !valid(values.maxReps, exerciseLimits.repetitions)) return 'Informe repetições inteiras de 1 a 100.';
  if (Number(values.maxReps) < Number(values.minReps)) return 'A repetição máxima deve ser maior ou igual à mínima.';
  return null;
}

export function exerciseFromForm(values: ExerciseFormValues, id: string): WorkoutExercise<'custom'> {
  const error = exerciseFormError(values);
  if (error) throw new Error(error);
  const min = Number(values.minReps); const max = Number(values.maxReps);
  return { id, muscleGroup: values.muscleGroup!, name: values.name.trim(), sets: Number(values.sets),
    repetitionTarget: min === max ? { kind: 'fixed', repetitions: min } : { kind: 'range', min, max },
    ...(values.notes.trim() ? { notes: values.notes.trim() } : {}) };
}

export function insertExercise(workout: WorkoutTemplate<'custom'>, exercise: WorkoutExercise<'custom'>): WorkoutTemplate<'custom'> {
  if (workout.exercises.some((item) => item.id === exercise.id)) throw new Error('ID de exercício duplicado.');
  return { ...workout, exercises: [...workout.exercises, structuredClone(exercise)] };
}

export function updateExercise(workout: WorkoutTemplate<'custom'>, exercise: WorkoutExercise<'custom'>): WorkoutTemplate<'custom'> {
  if (!workout.exercises.some((item) => item.id === exercise.id)) throw new Error('Exercício não encontrado.');
  return { ...workout, exercises: workout.exercises.map((item) => item.id === exercise.id ? { ...item, ...structuredClone(exercise), notes: exercise.notes } : item) };
}
