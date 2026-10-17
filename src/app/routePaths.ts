export const routePaths = {
  home: '/',
  workoutHistory: '/historico',
  workoutHistoryDetail: '/historico/:entryId',
  routineOverview: '/rotina',
  routineWorkoutEditor: '/rotina/treinos/:workoutId',
  workoutSummary: '/treinos/:workoutId',
  sessionSummary: '/sessoes/:sessionId/resumo',
  exerciseSession: '/sessoes/:sessionId/exercicios/:exerciseId',
  cardio: '/sessoes/:sessionId/cardio',
  workoutReview: '/sessoes/:sessionId/avaliacao',
} as const;
