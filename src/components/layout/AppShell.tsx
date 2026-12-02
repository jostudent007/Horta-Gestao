import { useEffect, useState, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { MenuDrawer } from './MenuDrawer';
import { Toast } from '../ui/Toast';

interface AppShellProps {
  headerSubtitle?: string;
  drawerSubtitle?: string;
  drawerExtra?: (closeMenu: () => void) => ReactNode;
  topBanner?: ReactNode;
  toastMessage?: string | null;
}

export function AppShell({
  headerSubtitle,
  drawerSubtitle,
  drawerExtra,
  topBanner,
  toastMessage = null,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="app-shell">
      <Header subtitle={headerSubtitle} onOpenMenu={() => setMenuOpen(true)} />

      <main className="main-scroll-area px-4">
        {topBanner}
        <Outlet />
      </main>

      <BottomNav />

      <MenuDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        subtitle={drawerSubtitle}
        extraSections={drawerExtra ? drawerExtra(() => setMenuOpen(false)) : undefined}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
