import { Route, Routes } from 'react-router';
import { Home } from '../pages/home/Home';
import { WorkoutSummary } from '../pages/workout-summary/WorkoutSummary';
import { ExerciseSession } from '../pages/exercise-session/ExerciseSession';
import { Cardio } from '../pages/cardio/Cardio';
import { WorkoutReview } from '../pages/workout-review/WorkoutReview';
import { RoutineOverview } from '../pages/routine-overview/RoutineOverview';
import { RoutineDraftProvider } from '../features/routine/RoutineDraftProvider';
import { RoutineWorkoutEditor } from '../pages/routine-workout-editor/RoutineWorkoutEditor';
import { WorkoutEditorProvider } from '../pages/routine-workout-editor/WorkoutEditorProvider';
import { RoutineExerciseEditor } from '../pages/routine-exercise-editor/RoutineExerciseEditor';
import { routePaths } from './routePaths';
import { WorkoutHistory } from '../pages/workout-history/WorkoutHistory';
import { WorkoutHistoryDetail } from '../pages/workout-history/WorkoutHistoryDetail';

// Cinco telas do fluxo principal.
export function AppRoutes() {
  return (
    <Routes>
      <Route path={routePaths.home} element={<Home />} />
      <Route path={routePaths.workoutHistory} element={<WorkoutHistory />} />
      <Route path={routePaths.workoutHistoryDetail} element={<WorkoutHistoryDetail />} />
      <Route element={<RoutineDraftProvider />}>
        <Route path={routePaths.routineOverview} element={<RoutineOverview />} />
        <Route path={routePaths.routineWorkoutEditor} element={<WorkoutEditorProvider />}>
          <Route index element={<RoutineWorkoutEditor />} />
          <Route path="exercicios/novo" element={<RoutineExerciseEditor />} />
          <Route path="exercicios/:exerciseId/editar" element={<RoutineExerciseEditor />} />
        </Route>
      </Route>
      <Route path={routePaths.workoutSummary} element={<WorkoutSummary />} />
      <Route path={routePaths.sessionSummary} element={<WorkoutSummary />} />
      <Route path={routePaths.exerciseSession} element={<ExerciseSession />} />
      <Route path={routePaths.cardio} element={<Cardio />} />
      <Route path={routePaths.workoutReview} element={<WorkoutReview />} />
      <Route path="*" element={null} />
    </Routes>
  );
}
