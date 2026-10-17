import type { MuscleGroup, SequencedRoutine } from './types.ts';
import { parseLocalDate } from '../../utils/date.ts';

export const muscleGroups: readonly MuscleGroup[] = ['chest', 'triceps', 'back', 'biceps', 'legs', 'shoulders', 'other'];

export function validateSequencedRoutine(routine: SequencedRoutine): void {
  parseLocalDate(routine.startDate);
  if (!routine.id.trim() || !routine.userId.trim() || !routine.name.trim()) throw new Error('Rotina deve ter identificador, usuário e nome.');
  if (routine.schedule !== 'sequence') throw new Error('Estrutura de calendário incompatível.');
  if (routine.days.length !== 7 || new Set(routine.days.map((day) => day.weekday)).size !== 7
    || new Set(routine.days.map((day) => day.id)).size !== 7
    || routine.days.some((day) => !day.id.trim() || !Number.isInteger(day.weekday) || day.weekday < 0 || day.weekday > 6
      || !['workout', 'rest'].includes(day.kind) || 'workoutTemplateId' in day)) {
    throw new Error('Informe os sete dias sem duplicatas e sem vincular treinos ao calendário.');
  }
  if (new Set(routine.sequence.map((item) => item.id)).size !== routine.sequence.length) throw new Error('Sequência deve ter treinos com IDs únicos.');
  for (const workout of routine.sequence) {
    if (!workout.id.trim() || !workout.name.trim()
      || workout.muscleGroups.some((group) => !muscleGroups.includes(group))) throw new Error('Treino inválido.');
    if (new Set(workout.exercises.map((exercise) => exercise.id)).size !== workout.exercises.length) throw new Error('IDs de exercícios devem ser únicos dentro do treino.');
    for (const exercise of workout.exercises) {
      if (!exercise.id.trim() || !exercise.name.trim() || !muscleGroups.includes(exercise.muscleGroup)
        || !Number.isSafeInteger(exercise.sets) || exercise.sets < 1
        || 'exerciseId' in exercise || 'suggestedLoadKg' in exercise) throw new Error('Exercício personalizado inválido.');
      const target = exercise.repetitionTarget;
      const valid = (value: number) => Number.isSafeInteger(value) && value > 0;
      if (target.kind === 'fixed' ? !valid(target.repetitions)
        : target.kind !== 'range' || !valid(target.min) || !valid(target.max) || target.min > target.max) throw new Error('Meta de repetições inválida.');
    }
    if (workout.cardio && (!workout.cardio.activity.trim() || !Number.isFinite(workout.cardio.targetMinutes) || workout.cardio.targetMinutes <= 0
      || 'targetSpeedKmh' in workout.cardio)) throw new Error('Cardio deve possuir atividade e duração positiva.');
  }
}

