import type { SequencedRoutine } from '../../features/routine/types.ts';

/** Exemplo editável do repository em memória e fixture dos testes; não é regra de calendário. */
export const mockSequencedRoutine: SequencedRoutine = {
  id: 'sequence-example', userId: 'user-1', name: 'Rotina por sequência', schedule: 'sequence', startDate: '2026-10-05',
  days: [
    { id: 'sun', weekday: 0, kind: 'workout' }, { id: 'mon', weekday: 1, kind: 'workout' },
    { id: 'tue', weekday: 2, kind: 'workout' }, { id: 'wed', weekday: 3, kind: 'rest' },
    { id: 'thu', weekday: 4, kind: 'workout' }, { id: 'fri', weekday: 5, kind: 'workout' },
    { id: 'sat', weekday: 6, kind: 'rest' },
  ],
  sequence: [
    { id: 'sequence-chest', name: 'Peito + Tríceps', muscleGroups: ['chest', 'triceps'], cardio: { activity: 'Esteira', targetMinutes: 30 },
      exercises: [
        { id: 'custom-bench', name: 'Supino máquina', muscleGroup: 'chest', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 10 }, notes: 'Ajustar o banco antes de começar.' },
        { id: 'custom-triceps', name: 'Tríceps na corda', muscleGroup: 'triceps', sets: 3, repetitionTarget: { kind: 'range', min: 10, max: 12 } },
      ] },
    { id: 'sequence-back', name: 'Costas + Bíceps', muscleGroups: ['back', 'biceps'], cardio: null,
      exercises: [{ id: 'custom-row', name: 'Minha remada', muscleGroup: 'back', sets: 3, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
        { id: 'custom-curl', name: 'Rosca no cabo', muscleGroup: 'biceps', sets: 2, repetitionTarget: { kind: 'fixed', repetitions: 12 } }] },
    { id: 'sequence-legs', name: 'Perna', muscleGroups: ['legs'], cardio: null,
      exercises: [{ id: 'custom-leg', name: 'Agachamento livre', muscleGroup: 'legs', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 10 } }] },
    { id: 'sequence-shoulders', name: 'Ombro', muscleGroups: ['shoulders', 'other'], cardio: null,
      exercises: [{ id: 'custom-shoulder', name: 'Elevação lateral', muscleGroup: 'shoulders', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 12 } },
        { id: 'custom-other', name: 'Meu exercício complementar', muscleGroup: 'other', sets: 2, repetitionTarget: { kind: 'fixed', repetitions: 10 } }] },
  ],
};

