/** Datas civis no formato YYYY-MM-DD, sem conversão implícita para UTC. */
export type LocalDate = string;
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // domingo = 0

export interface User {
  id: string;
  name: string;
  timeZone: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroups: string[];
  image?: { src: string; alt: string };
  instructions?: string;
}

export type RepetitionTarget =
  | { kind: 'fixed'; repetitions: number }
  | { kind: 'range'; min: number; max: number };

export type MuscleGroup = 'chest' | 'triceps' | 'back' | 'biceps' | 'legs' | 'shoulders' | 'other';
export type ExerciseSource = 'catalog' | 'custom';

interface WorkoutExerciseBase {
  id: string; // identifica a prescrição, mesmo quando o exercício se repete
  sets: number;
  repetitionTarget: RepetitionTarget;
}

/** O formato antigo é o padrão enquanto as telas ainda usam o catálogo. */
export type WorkoutExercise<Source extends ExerciseSource = 'catalog'> = WorkoutExerciseBase &
  (Source extends 'custom' ? { name: string; muscleGroup: MuscleGroup; notes?: string }
    : { exerciseId: string; suggestedLoadKg?: number; muscleGroup?: string });

export interface CardioPrescription {
  activity: string;
  targetMinutes: number;
  targetSpeedKmh?: number;
  image?: { src: string; alt: string };
}

export interface WorkoutTemplate<Source extends ExerciseSource = 'catalog'> {
  id: string;
  name: string;
  muscleGroups: (Source extends 'custom' ? MuscleGroup : string)[];
  exercises: WorkoutExercise<Source>[]; // a posição no array define a ordem
  cardio: (Source extends 'custom' ? Omit<CardioPrescription, 'targetSpeedKmh'> : CardioPrescription) | null;
  image?: { src: string; alt: string };
}

export type RoutineDay<Schedule extends 'weekly' | 'sequence' = 'weekly'> =
  | ({ id: string; weekday: Weekday; kind: 'workout' } &
    (Schedule extends 'weekly' ? { workoutTemplateId: string } : { workoutTemplateId?: never }))
  | { id: string; weekday: Weekday; kind: 'rest' };

export interface Routine<Day extends RoutineDay<'weekly' | 'sequence'> = RoutineDay> {
  id: string;
  userId: string;
  name: string;
  days: Day[];
}

/** Evolução da mesma entidade; calendário independente dos treinos da sequência. */
export interface SequencedRoutine extends Routine<RoutineDay<'sequence'>> {
  schedule: 'sequence';
  startDate: LocalDate;
  sequence: WorkoutTemplate<'custom'>[]; // ordem persistida, sem letras como IDs
  recordedDays?: RecordedRoutineDay[]; // evidência observada; nunca usada para resolver a programação atual
}

export type RecordedRoutineDay = { date: LocalDate; routineId: string; mode: 'real' | 'simulation' } &
  ({ kind: 'rest' } | { kind: 'workout'; workoutId: string; name: string; sequenceLabel: string });
