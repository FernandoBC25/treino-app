import { useEffect, useRef, useState } from 'react';
import type { MuscleGroup, WorkoutTemplate } from '../../../features/routine/types';
import { MuscleGroupPicker } from '../../../components/routine/MuscleGroupPicker';

export function WorkoutIdentityDialog({ workout, onSave, onClose }: {
  workout: WorkoutTemplate<'custom'>;
  onSave: (name: string, groups: MuscleGroup[]) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(workout.name);
  const [groups, setGroups] = useState([...workout.muscleGroups]);
  const [error, setError] = useState('');
  useEffect(() => { const element = dialog.current!; element.showModal(); return () => element.close(); }, []);
  function save() {
    if (!name.trim() || !groups.length) { setError('Informe um nome e selecione pelo menos um grupo muscular.'); return; }
    onSave(name.trim(), groups); onClose();
  }
  return <dialog ref={dialog} className="identity-dialog" aria-labelledby="identity-title" onCancel={onClose}>
    <header><h2 id="identity-title">Editar nome e grupos</h2><button type="button" aria-label="Fechar edição de nome e grupos" onClick={onClose}>×</button></header>
    <label className="editor-field">Nome do treino<input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label>
    <h3>Grupos musculares</h3><p>Selecione os grupos musculares principais deste treino. Você pode escolher mais de um.</p>
    <MuscleGroupPicker multiple value={groups} onChange={setGroups} />
    {error && <p role="alert" className="routine-error">{error}</p>}
    <footer><button className="routine-save" type="button" onClick={save}>Salvar alterações</button><button className="editor-cancel" type="button" onClick={onClose}>Cancelar</button></footer>
  </dialog>;
}
