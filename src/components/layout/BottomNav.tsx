import { Calendar, Home, MessageSquare, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { key: 'inicio', label: 'Início', path: '/', Icon: Home },
  { key: 'agenda', label: 'Agenda', path: '/agenda', Icon: Calendar },
  { key: 'pessoas', label: 'Pessoas', path: '/pessoas', Icon: Users },
  { key: 'comunicacao', label: 'Avisos', path: '/comunicacao', Icon: MessageSquare },
] as const;

function resolveActiveKey(pathname: string): string {
  if (pathname === '/') return 'inicio';
  if (pathname.startsWith('/agenda')) return 'agenda';
  if (pathname.startsWith('/pessoas')) return 'pessoas';
  if (pathname.startsWith('/comunicacao')) return 'comunicacao';
  return '';
}

export function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeKey = resolveActiveKey(pathname);

  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed-bar-bottom bg-white/95 backdrop-blur-md border-t border-line px-2 pt-2 shadow-[0_-4px_20px_rgba(27,67,50,0.06)]"
    >
      <div className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ key, label, path, Icon }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => navigate(path)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-2xl transition active:scale-95 ${
                isActive ? 'bg-sage text-forest' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
