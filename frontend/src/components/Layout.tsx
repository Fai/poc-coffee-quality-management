import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogOut, Menu, X, Globe } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { useAuthStore } from '../services/auth';
import { DEMO_MODE } from '../demo/mode';
import { roleForPath } from '../roles';
import RoleSwitcher from './RoleSwitcher';
import clsx from 'clsx';

export default function Layout() {
  const { t, i18n } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const role = roleForPath(pathname);
  const isThai = i18n.language.startsWith('th');

  const handleLogout = () => { logout(); navigate('/login'); };
  const toggleLang = () => i18n.changeLanguage(isThai ? 'en' : 'th');

  return (
    <div
      className="min-h-screen flex flex-col"
      data-role={role.id}
      style={{ '--accent-rgb': role.accentRgb } as CSSProperties}
    >
      {/* Header */}
      <header className="bg-coffee-600 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sticky top-0 z-50">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-1" aria-label={t('nav.menu')}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="text-lg font-semibold truncate">{t('app.name')}</h1>
        </div>
        {/* Own full-width row on phones, inline from md up */}
        <RoleSwitcher activeRole={role.id} className="order-last w-full md:order-none md:w-auto" />
        <button
          onClick={toggleLang}
          className="flex items-center gap-1 p-2 hover:bg-coffee-700 rounded-lg text-sm font-medium"
          title={t('nav.toggleLanguage')}
          aria-label={t('nav.toggleLanguage')}
        >
          <Globe size={20} />
          <span>{isThai ? 'TH' : 'EN'}</span>
        </button>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <nav className={clsx(
          'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-coffee-100 transform transition-transform lg:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        )}>
          <div className="p-4 pt-28 md:pt-16 lg:pt-4 space-y-1">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-accent">{t(role.label)}</p>
            {role.nav.map(({ path, icon: Icon, label, end }) => (
              <NavLink
                key={path}
                to={path}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-lg border-l-4 transition-colors',
                  isActive
                    ? 'border-accent bg-accent/10 text-accent font-medium'
                    : 'border-transparent text-coffee-600 hover:bg-coffee-50'
                )}
              >
                <Icon size={20} />
                <span>{t(label)}</span>
              </NavLink>
            ))}
            {!DEMO_MODE && (
              <>
                <hr className="my-4 border-coffee-100" />
                <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 rounded-lg text-coffee-600 hover:bg-coffee-50 w-full">
                  <LogOut size={20} />
                  <span>{t('nav.logout')}</span>
                </button>
              </>
            )}
          </div>
        </nav>

        {/* Overlay */}
        {menuOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMenuOpen(false)} />}

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
