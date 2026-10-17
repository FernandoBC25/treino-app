import { Icon } from '../../../components/ui/Icon';
import type { IconName } from '../../../components/ui/Icon';

export function CardioField({ id, label, optional, icon, unit, value, onChange }: {
  id: string; label: string; optional?: boolean; icon: IconName; unit: string; value: string; onChange: (value: string) => void;
}) {
  return <div className="cardio-field">
    <Icon name={icon} /><label htmlFor={id}>{label}{optional && <span> (opcional)</span>}</label>
    <div className="cardio-input"><input id={id} type="text" inputMode="decimal" autoComplete="off" required={!optional}
      aria-label={label} aria-describedby={`${id}-unit`} placeholder="—" value={value} onChange={(event) => onChange(event.target.value)} /><span id={`${id}-unit`}>{unit}</span></div>
  </div>;
}

