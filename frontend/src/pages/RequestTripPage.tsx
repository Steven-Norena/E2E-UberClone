import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAvailableDrivers } from '../api/users';
import { createTrip } from '../api/trips';
import type { User } from '../types';
import { extractErrorMessage } from '../api/client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import { initials } from '../utils/format';

export default function RequestTripPage() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<User[]>([]);
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(true);
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getAvailableDrivers();
        if (!cancelled) setDrivers(data);
      } catch (err) {
        if (!cancelled) setError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoadingDrivers(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const trip = await createTrip({ pickupAddress: pickup, dropoffAddress: dropoff });
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Pedir un viaje</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Cuéntanos dónde estás y a dónde vas. Un conductor disponible aceptará tu solicitud.
        </p>
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="mb-4 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
          Conductores disponibles ahora
        </h2>
        {isLoadingDrivers ? (
          <LoadingSpinner label="Buscando conductores…" />
        ) : drivers.length === 0 ? (
          <p className="text-sm text-[var(--color-text-faint)]">
            No hay conductores disponibles en este momento. Igual puedes solicitar tu viaje.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                className="flex items-center gap-2.5 rounded-lg border border-[var(--color-border-soft)] bg-[var(--color-surface-raised)] px-3 py-2"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full font-mono text-[11px] font-semibold text-[var(--color-ink)]"
                  style={{ backgroundColor: 'var(--color-teal)' }}
                >
                  {initials(driver)}
                </span>
                <div>
                  <p className="text-sm leading-tight">{driver.firstName} {driver.lastName}</p>
                  <p className="font-mono text-[10px] text-[var(--color-text-faint)]">★ {driver.rating.toFixed(1)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <ErrorAlert message={error} />
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Origen</span>
          <input
            required
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Ej. Av. Javier Prado 1200, San Isidro"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">Destino</span>
          <input
            required
            value={dropoff}
            onChange={(e) => setDropoff(e.target.value)}
            placeholder="Ej. Miraflores, Lima"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 rounded-lg py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-60"
          style={{ backgroundColor: 'var(--color-amber)' }}
        >
          {isSubmitting ? 'Solicitando…' : 'Confirmar viaje'}
        </button>
      </form>
    </div>
  );
}
