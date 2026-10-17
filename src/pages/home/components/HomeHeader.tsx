import { Icon } from '../../../components/ui/Icon';

export function HomeHeader({ name }: { name: string }) {
  return (
    <header className="home-header">
      <Icon name="dumbbell" className="home-brand" />
      <p className="home-greeting">Olá, <strong>{name}</strong></p>
      <div className="home-header-actions">
        <button type="button" className="header-button notification-button" aria-label="Notificações (em breve)" aria-disabled="true">
          <Icon name="bell" />
        </button>
        <button type="button" className="header-button profile-button" aria-label="Perfil (em breve)" aria-disabled="true">
          <Icon name="user" />
        </button>
      </div>
    </header>
  );
}
