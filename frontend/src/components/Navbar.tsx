import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const homePath = user.role === 'PASSENGER' ? '/passenger' : '/driver';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `font-mono text-xs uppercase tracking-wider transition-colors ${
      isActive ? 'text-[var(--color-amber)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-ink-soft)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-6">
          <NavLink to={homePath} className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-[var(--color-ink)]"
              style={{ backgroundColor: 'var(--color-amber)' }}
            >
              R
            </span>
            <span className="font-display text-base font-semibold tracking-tight">RUTA</span>
          </NavLink>
          <nav className="hidden items-center gap-5 sm:flex">
            <NavLink to={homePath} className={linkClass} end>
              Panel
            </NavLink>
            <NavLink to="/history" className={linkClass}>
              Historial
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm leading-tight text-[var(--color-text)]">{user.firstName} {user.lastName}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">{user.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-coral)] hover:text-[var(--color-coral-strong)]"
          >
            Salir
          </button>
        </div>
      </div>
      <nav className="flex items-center gap-5 border-t border-[var(--color-border-soft)] px-5 py-2 sm:hidden">
        <NavLink to={homePath} className={linkClass} end>
          Panel
        </NavLink>
        <NavLink to="/history" className={linkClass}>
          Historial
        </NavLink>
      </nav>
    </header>
  );
}
