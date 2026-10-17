import type { SequencedRoutine, WorkoutTemplate } from './types.ts';

export function replaceWorkout(routine: SequencedRoutine, workout: WorkoutTemplate<'custom'>): SequencedRoutine {
  if (!routine.sequence.some((item) => item.id === workout.id)) throw new Error('Treino não encontrado.');
  return { ...routine, sequence: routine.sequence.map((item) => item.id === workout.id ? structuredClone(workout) : item) };
}

export function moveExercise(workout: WorkoutTemplate<'custom'>, id: string, direction: -1 | 1): WorkoutTemplate<'custom'> {
  const index = workout.exercises.findIndex((item) => item.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= workout.exercises.length) return workout;
  const exercises = [...workout.exercises];
  [exercises[index], exercises[target]] = [exercises[target], exercises[index]];
  return { ...workout, exercises };
}

export function removeExercise(workout: WorkoutTemplate<'custom'>, id: string): WorkoutTemplate<'custom'> {
  return { ...workout, exercises: workout.exercises.filter((item) => item.id !== id) };
}

export function workoutEditError(workout: WorkoutTemplate<'custom'>): string | null {
  if (!workout.name.trim()) return 'Informe o nome do treino.';
  if (!workout.muscleGroups.length) return 'Selecione pelo menos um grupo muscular.';
  if (workout.cardio && (!Number.isFinite(workout.cardio.targetMinutes) || workout.cardio.targetMinutes <= 0)) return 'Informe uma duração de cardio maior que zero.';
  return null;
}
