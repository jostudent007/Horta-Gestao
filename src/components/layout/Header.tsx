import { Leaf, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  subtitle?: string;
  onOpenMenu: () => void;
}

export function Header({
  subtitle = 'Semestre 2026.2 · Gestão',
  onOpenMenu,
}: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="fixed-bar-top bg-cream/95 backdrop-blur-md border-b border-line px-4 pb-3 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="flex items-center gap-2.5 text-left min-h-[44px] min-w-0 focus:outline-none group"
      >
        <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center shrink-0 shadow-xs group-active:scale-95 transition">
          <Leaf className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
        </div>
        <div className="leading-tight min-w-0">
          <p className="font-display font-extrabold text-[11px] tracking-[0.04em] min-[390px]:tracking-[0.08em] text-forest uppercase truncate">
            Horta Comunitária · UFRN
          </p>
          <p className="text-[11px] font-medium text-ink-muted truncate">{subtitle}</p>
        </div>
      </button>

      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menu de navegação"
        className="min-h-[44px] px-3 rounded-xl bg-white border border-line text-xs font-semibold text-ink hover:bg-sage-soft active:scale-95 transition flex items-center gap-1.5 shadow-2xs shrink-0"
      >
        <Menu className="w-4 h-4 text-forest" strokeWidth={2.2} aria-hidden="true" />
        <span>Menu</span>
      </button>
    </header>
  );
}
