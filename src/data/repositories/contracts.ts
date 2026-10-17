import type { Exercise, SequencedRoutine, User } from '../../features/routine/types';
import type { WorkoutSession } from '../../features/workout/types';

export interface RoutineRepository<T> {
  getForUser(userId: string): Promise<T | null>;
}

export interface MutableRoutineRepository<T> extends RoutineRepository<T> {
  save(routine: T): Promise<void>;
  observeForDate?(userId: string, date: string, mode: 'real' | 'simulation'): Promise<void>;
}

export interface Repositories {
  managedRoutine?: MutableRoutineRepository<SequencedRoutine>;
  user: { getCurrent(): Promise<User> };
  exercises: { list(): Promise<Exercise[]> };
  sessions: {
    listForUser(userId: string): Promise<WorkoutSession[]>;
    getById(id: string): Promise<WorkoutSession | null>;
    save(session: WorkoutSession): Promise<void>;
    saveImmediately?(session: WorkoutSession): void;
    resetForDate?(userId: string, routineId: string, date: string): Promise<void>;
  };
}
