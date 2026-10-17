// Fixture legada do fluxo de catálogo; não alimenta Home/Resumo atuais.
import type { Routine, WorkoutTemplate } from '../../features/routine/types';
import dumbbell from '../../assets/dumbbell.png';
import backMachine from '../../assets/back-machine.png';
import legPress from '../../assets/leg-press.png';
import treadmill from '../../assets/cardio-treadmill.png';

export const mockWorkouts: WorkoutTemplate[] = [
  {
    id: 'workout-a', name: 'Peito + Tríceps', muscleGroups: ['Peito', 'Tríceps'],
    exercises: [
      { id: 'a-1', exerciseId: 'bench-press', sets: 4, repetitionTarget: { kind: 'range', min: 8, max: 12 }, suggestedLoadKg: 20 },
      { id: 'a-2', exerciseId: 'incline-press', sets: 4, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
      { id: 'a-3', exerciseId: 'chest-fly', sets: 4, repetitionTarget: { kind: 'range', min: 10, max: 15 } },
      { id: 'a-4', exerciseId: 'triceps-dips', sets: 4, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
      { id: 'a-5', exerciseId: 'triceps-pushdown', sets: 4, repetitionTarget: { kind: 'range', min: 10, max: 15 }, suggestedLoadKg: 15 },
      { id: 'a-6', exerciseId: 'triceps-extension', sets: 4, repetitionTarget: { kind: 'range', min: 10, max: 15 } },
    ],
    cardio: { activity: 'Esteira', targetMinutes: 30, image: { src: treadmill, alt: 'Esteira em uma academia iluminada' } },
    image: { src: dumbbell, alt: 'Halter com anilhas pretas' },
  },
  {
    id: 'workout-b', name: 'Pernas', muscleGroups: ['Pernas'],
    exercises: [{ id: 'b-1', exerciseId: 'leg-press', sets: 3, repetitionTarget: { kind: 'range', min: 8, max: 10 }, suggestedLoadKg: 20 }],
    cardio: null,
    image: { src: legPress, alt: 'Equipamento de leg press para pernas' },
  },
  {
    id: 'workout-c', name: 'Costas + Bíceps', muscleGroups: ['Costas', 'Bíceps'],
    exercises: [
      { id: 'c-1', exerciseId: 'cable-row', sets: 3, repetitionTarget: { kind: 'range', min: 8, max: 12 } },
      { id: 'c-2', exerciseId: 'biceps-curl', sets: 3, repetitionTarget: { kind: 'fixed', repetitions: 12 } },
    ],
    cardio: null, image: { src: backMachine, alt: 'Equipamento de remada para costas' },
  },
  {
    id: 'workout-d', name: 'Ombro + Trapézio', muscleGroups: ['Ombros', 'Trapézio'],
    exercises: [{ id: 'd-1', exerciseId: 'shoulder-press', sets: 3, repetitionTarget: { kind: 'range', min: 8, max: 12 } }],
    cardio: null, image: { src: dumbbell, alt: 'Halter para exercícios de ombro' },
  },
];

export const mockRoutine: Routine = {
  id: 'routine-1', userId: 'user-1', name: 'Rotina exemplo',
  days: [
    { id: 'monday', weekday: 1, kind: 'workout', workoutTemplateId: 'workout-a' },
    { id: 'tuesday', weekday: 2, kind: 'workout', workoutTemplateId: 'workout-c' },
    { id: 'wednesday', weekday: 3, kind: 'workout', workoutTemplateId: 'workout-b' },
    { id: 'thursday', weekday: 4, kind: 'workout', workoutTemplateId: 'workout-d' },
    { id: 'friday', weekday: 5, kind: 'workout', workoutTemplateId: 'workout-a' },
    { id: 'saturday', weekday: 6, kind: 'workout', workoutTemplateId: 'workout-b' },
    { id: 'sunday', weekday: 0, kind: 'rest' },
  ],
};
