import { createContext, useContext } from 'react';
import { Outlet } from 'react-router';
import { useWorkoutEditor } from './useWorkoutEditor';

const Context = createContext<ReturnType<typeof useWorkoutEditor> | null>(null);

export function WorkoutEditorProvider() {
  const model = useWorkoutEditor();
  return <Context.Provider value={model}><Outlet /></Context.Provider>;
}

export function useWorkoutEditorDraft() {
  const model = useContext(Context);
  if (!model) throw new Error('Formulário deve estar dentro do editor de treino.');
  return model;
}
