import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyDriverTrips, getMyTrips } from '../api/trips';
import type { Trip, TripStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { extractErrorMessage } from '../api/client';
import { formatDateTime, fullName } from '../utils/format';

const FILTERS: Array<{ label: string; value: TripStatus | 'ALL' }> = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Pendiente', value: 'PENDING' },
  { label: 'En curso', value: 'IN_PROGRESS' },
  { label: 'Completado', value: 'COMPLETED' },
];

export default function HistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TripStatus | 'ALL'>('ALL');

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const data = user.role === 'PASSENGER' ? await getMyTrips() : await getMyDriverTrips();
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
  }, [user]);

  const filtered = filter === 'ALL' ? trips : trips.filter((t) => t.status === filter);
  const isPassenger = user?.role === 'PASSENGER';

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Historial de viajes</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {isPassenger ? 'Todos los viajes que has solicitado.' : 'Todos los viajes que has aceptado.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              filter === f.value
                ? 'border-[var(--color-amber)] text-[var(--color-amber-strong)]'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-text-faint)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading && <LoadingSpinner label="Cargando historial…" />}
      <ErrorAlert message={error} />

      {!isLoading && !error && (
        <>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--color-border)] p-8 text-center text-sm text-[var(--color-text-faint)]">
              No hay viajes con este filtro.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-raised)] text-left">
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">#</th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">Ruta</th>
                    <th className="hidden px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)] sm:table-cell">
                      {isPassenger ? 'Conductor' : 'Pasajero'}
                    </th>
                    <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">Estado</th>
                    <th className="hidden px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)] md:table-cell">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((trip) => {
                    const counterpart = isPassenger ? trip.driver : trip.passenger;
                    return (
                      <tr
                        key={trip.id}
                        onClick={() => navigate(`/trips/${trip.id}`)}
                        className="cursor-pointer border-b border-[var(--color-border-soft)] bg-[var(--color-surface)] last:border-none hover:bg-[var(--color-surface-hover)]"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-[var(--color-text-faint)]">{trip.id}</td>
                        <td className="px-4 py-3">
                          <p className="text-[var(--color-text)]">{trip.pickupAddress}</p>
                          <p className="text-xs text-[var(--color-text-faint)]">→ {trip.dropoffAddress}</p>
                        </td>
                        <td className="hidden px-4 py-3 text-[var(--color-text-muted)] sm:table-cell">
                          {counterpart ? fullName(counterpart) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={trip.status} />
                        </td>
                        <td className="hidden px-4 py-3 font-mono text-xs text-[var(--color-text-faint)] md:table-cell">
                          {formatDateTime(trip.requestedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
