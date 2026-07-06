import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/client';
import ErrorAlert from '../components/ErrorAlert';
import AuthShell from '../components/AuthShell';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(user.role === 'PASSENGER' ? '/passenger' : '/driver');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('pass123');
  };

  return (
    <AuthShell title="Bienvenido de vuelta" subtitle="Ingresa a tu cuenta para pedir o aceptar viajes.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <ErrorAlert message={error} />
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Correo</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ana@uber.com"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Contraseña</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 rounded-lg py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-60"
          style={{ backgroundColor: 'var(--color-amber)' }}
        >
          {isSubmitting ? 'Ingresando…' : 'Ingresar'}
        </button>

        <p className="text-center text-sm text-[var(--color-text-muted)]">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-[var(--color-amber)] hover:underline">
            Regístrate
          </Link>
        </p>

        <div className="mt-2 rounded-lg border border-dashed border-[var(--color-border)] p-3">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">
            Cuentas de prueba (contraseña: pass123)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['ana@uber.com', 'mario@uber.com', 'carlos@uber.com', 'pedro@uber.com'].map((demoEmail) => (
              <button
                key={demoEmail}
                type="button"
                onClick={() => fillDemo(demoEmail)}
                className="rounded-md border border-[var(--color-border)] px-2 py-1 font-mono text-[10px] text-[var(--color-text-muted)] hover:border-[var(--color-teal)] hover:text-[var(--color-teal-strong)]"
              >
                {demoEmail}
              </button>
            ))}
          </div>
        </div>
      </form>
    </AuthShell>
  );
}
