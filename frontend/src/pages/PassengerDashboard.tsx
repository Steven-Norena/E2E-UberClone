import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyTrips } from '../api/trips';
import type { Trip } from '../types';
import TripCard from '../components/TripCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { extractErrorMessage } from '../api/client';

export default function PassengerDashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyTrips();
        if (!cancelled) setTrips(data);
      } catch (err) {
        if (!cancelled) setError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const active = trips.filter((t) => t.status !== 'COMPLETED');
  const past = trips.filter((t) => t.status === 'COMPLETED');

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-faint)]">Hola de nuevo</p>
          <h1 className="mt-1 font-display text-2xl font-semibold">{user?.firstName} {user?.lastName}</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">¿A dónde vamos hoy?</p>
        </div>
        <Link
          to="/passenger/request"
          className="whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
          style={{ backgroundColor: 'var(--color-amber)' }}
        >
          + Pedir un viaje
        </Link>
      </section>

      {isLoading && <LoadingSpinner label="Cargando tus viajes…" />}
      <ErrorAlert message={error} />

      {!isLoading && !error && (
        <>
          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
              Viajes activos ({active.length})
            </h2>
            {active.length === 0 ? (
              <EmptyState text="No tienes viajes en curso. Pide uno cuando quieras salir." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {active.map((trip) => (
                  <TripCard key={trip.id} trip={trip} perspective="PASSENGER" />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                Viajes completados ({past.length})
              </h2>
              <Link to="/history" className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-amber)] hover:underline">
                Ver historial completo →
              </Link>
            </div>
            {past.length === 0 ? (
              <EmptyState text="Aún no completas ningún viaje." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {past.slice(0, 4).map((trip) => (
                  <TripCard key={trip.id} trip={trip} perspective="PASSENGER" />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center text-sm text-[var(--color-text-faint)]">
      {text}
    </div>
  );
}
