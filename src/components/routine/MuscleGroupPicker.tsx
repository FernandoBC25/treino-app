import type { MuscleGroup } from '../../features/routine/types';
import { muscleGroups } from '../../features/routine/validation';
import { muscleGroupLabels } from '../../features/routine/editing';
import { getMuscleGroupAsset } from '../../features/routine/muscleGroupAssets';

export function MuscleGroupPicker({ value, onChange, multiple = false }: {
  value: MuscleGroup[]; onChange: (value: MuscleGroup[]) => void; multiple?: boolean;
}) {
  return <div className="muscle-picker" role="group" aria-label={multiple ? 'Grupos musculares' : 'Grupo muscular principal'}>{muscleGroups.map((group) => {
    const asset = getMuscleGroupAsset(group); const selected = value.includes(group);
    return <button type="button" key={group} aria-label={muscleGroupLabels[group]} aria-pressed={selected} className={selected ? 'selected' : ''}
      onClick={() => onChange(multiple ? selected ? value.filter((item) => item !== group) : [...value, group] : [group])}>
      <img src={asset.src} alt="" />{selected && <span className="muscle-check">✓</span>}<strong>{muscleGroupLabels[group]}</strong>
    </button>;
  })}</div>;
}
