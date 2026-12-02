import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  subtitle?: string;
  extraSections?: ReactNode;
}

const MENU_ITEMS = [
  { num: '01', label: 'Início', path: '/' },
  { num: '02', label: 'Calendário', path: '/agenda' },
  { num: '03', label: 'Pessoas', path: '/pessoas' },
  { num: '04', label: 'Comunicação', path: '/comunicacao', badge: 'Sprint 2' },
  { num: '05', label: 'Presenças', path: '/presencas', badge: 'Sprint 2' },
  { num: '06', label: 'Relatórios', path: '/relatorios', badge: 'Sprint 2' },
] as const;

export function MenuDrawer({
  isOpen,
  onClose,
  subtitle = 'Espaço de gestão · 2026.2',
  extraSections,
}: MenuDrawerProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navegação"
      className="fixed-overlay-frame z-40 bg-cream flex flex-col animate-view"
    >
      <div
        className="px-4 pb-3 border-b border-line flex items-center justify-between bg-cream"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div>
          <p className="font-display font-extrabold text-[11px] tracking-[0.08em] text-forest uppercase">
            Horta Comunitária · UFRN
          </p>
          <p className="text-xs font-medium text-ink-muted">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-line text-xs font-semibold text-ink hover:bg-sage-soft active:scale-95 transition"
        >
          Fechar
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-5 pb-8 space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle px-2 mb-2">
          Navegação completa
        </p>

        {MENU_ITEMS.map((item) => (
          <button
            key={item.path}
            type="button"
            onClick={() => go(item.path)}
            className="w-full min-h-[52px] bg-white border border-line rounded-2xl px-4 py-3 flex items-center justify-between text-left hover:border-forest/30 active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-ink-subtle w-5">{item.num}</span>
              <span className="font-semibold text-sm text-ink">{item.label}</span>
              {'badge' in item && item.badge && (
                <span className="text-[10px] font-semibold bg-cream text-ink-subtle border border-line px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-ink-muted text-sm">→</span>
          </button>
        ))}

        {extraSections}
      </div>

      <div
        className="px-4 pt-3 border-t border-line bg-white/80 text-center"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
      >
        <p className="text-[11px] font-medium text-ink-muted">
          Horta Comunitária · UFRN · Sprint 1 (dados salvos localmente)
        </p>
      </div>
    </div>
  );
}
