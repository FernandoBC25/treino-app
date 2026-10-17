import type { ExerciseSource, LocalDate, WorkoutTemplate } from '../routine/types.ts';

export interface SetRecord {
  setNumber: number;
  repetitions: number;
  loadKg: number;
  completedAt: string;
}

export interface ExerciseExecution {
  prescriptionId: string;
  status: 'pending' | 'in_progress' | 'completed';
  sets: SetRecord[];
  drafts?: SetDraft[];
}

/** Texto em edição preserva vírgula decimal e preenchimento parcial na sessão. */
export interface SetDraft {
  setNumber: number;
  loadKg: string;
  repetitions: string;
}

export type CardioRecord =
  | { status: 'not_applicable' | 'pending' | 'skipped' }
  | { status: 'completed'; activity: string; minutes: number; speedKmh?: number; inclinePercent?: number; completedAt: string };

export interface CardioDraft {
  minutes: string;
  speedKmh: string;
  inclinePercent: string;
}

export interface WorkoutReview {
  rating: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  signals?: Array<'pain' | 'weakness' | 'discomfort'>;
}

export interface ReviewDraft {
  rating: WorkoutReview['rating'] | null;
  notes: string;
}

export interface WorkoutSession<Source extends ExerciseSource = ExerciseSource> {
  id: string;
  userId: string;
  routineId: string;
  routineDayId: string;
  scheduledDate: LocalDate;
  prescription: WorkoutTemplate<Source>; // snapshot: edições futuras não alteram o histórico
  status: 'in_progress' | 'completed';
  startedAt: string;
  executionStarted?: boolean; // compatível com sessões existentes; entrar na execução marca true
  sequenceLabel?: string; // letra na criação, não recalculada pela ordem atual da rotina
  completedAt?: string;
  currentExerciseId: string | null; // ID da prescrição
  exercises: ExerciseExecution[];
  cardio: CardioRecord;
  cardioDraft?: CardioDraft;
  review: WorkoutReview | null;
  reviewDraft?: ReviewDraft;
  reviewDecision?: 'submitted' | 'skipped';
}

export interface WorkoutState {
  currentSessionId: string | null;
  sessions: WorkoutSession[];
}
