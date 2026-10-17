import { useContext } from 'react';
import { WorkoutContext } from '../state/WorkoutProvider';

export function useWorkout() {
  const context = useContext(WorkoutContext);
  if (!context) throw new Error('useWorkout requer WorkoutProvider.');
  return context;
}
