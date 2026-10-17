import { Icon, type IconName } from '../../../components/ui/Icon';

// Detail icons retain their bounds even before the component stylesheet loads.
export function HistoryDetailIcon({ name, size = 24 }: { name: IconName; size?: 18 | 20 | 24 | 32 }) {
  return <Icon name={name} style={{ display: 'block', width: size, height: size, minWidth: size, maxWidth: size, maxHeight: size, flex: `0 0 ${size}px` }} />;
}
