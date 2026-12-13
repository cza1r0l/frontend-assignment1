import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { APP_NAME } from '@/core/config';
import { UserMenuContainer } from '@/features/auth';
import { NotificationBellContainer, ToastHostContainer } from '@/features/notifications';
import { usePrefs } from '@/features/settings';
import { useTheme } from '@/shared/theme/ThemeContext';
import { Spinner } from '@/shared/ui';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/experiments', label: 'Experiments' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
];

export function AppLayout() {
  usePrefs(); // make sure user preferences are loaded before any listener needs them
  const { theme, toggle } = useTheme();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="logo" aria-hidden>∿</span>{APP_NAME}</div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav ${isActive ? 'nav--active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar__foot">MSc research · synthetic image detection</p>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="iconbtn" onClick={toggle} aria-label="Toggle theme" title="Toggle theme">{theme === 'light' ? '☾' : '☀'}</button>
          <NotificationBellContainer />
          <UserMenuContainer />
        </header>
        <main>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <ToastHostContainer />
    </div>
  );
}
