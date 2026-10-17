import { Link } from 'react-router';
import { routePaths } from '../../../app/routePaths';
import { Icon } from '../../../components/ui/Icon';
import { parseLocalDate } from '../../../utils/date';

export function SummaryHeader({ name, date }: { name: string; date: string }) {
  const formatted = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parseLocalDate(date));
  return <header className="summary-header">
    <Link to={routePaths.home} className="summary-back" aria-label="Voltar para Home"><Icon name="back" /></Link>
    <div className="summary-greeting"><p>Olá, <strong>{name}!</strong></p><span>Bora para o treino?</span></div>
    <div className="summary-date"><Icon name="calendar" /><time dateTime={date}>{formatted}</time></div>
  </header>;
}
