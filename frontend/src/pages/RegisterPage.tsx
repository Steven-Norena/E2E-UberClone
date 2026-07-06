import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/client';
import ErrorAlert from '../components/ErrorAlert';
import AuthShell from '../components/AuthShell';
import type { Role } from '../types';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('PASSENGER');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await register({ firstName, lastName, email, password, role });
      navigate(user.role === 'PASSENGER' ? '/passenger' : '/driver');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell title="Crea tu cuenta" subtitle="Elige tu rol para empezar a pedir o aceptar viajes.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <ErrorAlert message={error} />

        <div className="grid grid-cols-2 gap-2">
          {(['PASSENGER', 'DRIVER'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-lg border px-3 py-2.5 text-center transition-colors ${
                role === r
                  ? 'border-[var(--color-amber)] bg-[var(--color-amber-dim)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-text-faint)]'
              }`}
            >
              <span
                className="block font-mono text-[11px] uppercase tracking-wider"
                style={{ color: role === r ? 'var(--color-amber-strong)' : 'var(--color-text-muted)' }}
              >
                {r === 'PASSENGER' ? 'Pasajero' : 'Conductor'}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Nombre</span>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-amber)]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Apellido</span>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-amber)]"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Correo</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-amber)]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Contraseña</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="mínimo 6 caracteres"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 rounded-lg py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-60"
          style={{ backgroundColor: 'var(--color-amber)' }}
        >
          {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>

        <p className="text-center text-sm text-[var(--color-text-muted)]">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-[var(--color-amber)] hover:underline">
            Ingresa
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
