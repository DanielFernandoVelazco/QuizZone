'use client';

const SECTIONS = [
  { id: 'gameplay', label: 'Preferencias de Juego', icon: 'sports_esports' },
  { id: 'account', label: 'Perfil & Cuenta', icon: 'badge' },
  { id: 'notifications', label: 'Notificaciones', icon: 'notifications_active' },
  { id: 'privacy', label: 'Privacidad & Seguridad', icon: 'shield' },
];

interface Props {
  activeId: string;
}

export function SettingsNav({ activeId }: Props) {
  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="flex flex-col gap-1.5">
      {SECTIONS.map((s) => {
        const isActive = activeId === s.id;
        return (
          <button
            key={s.id}
            onClick={() => handleClick(s.id)}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg font-label-md text-label-md transition-all text-left ${
              isActive
                ? 'bg-surface-container-high text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <div className="flex items-center gap-space-sm">
              <span
                className={`material-symbols-outlined ${isActive ? 'text-primary' : 'text-outline'}`}
              >
                {s.icon}
              </span>
              <span>{s.label}</span>
            </div>
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
