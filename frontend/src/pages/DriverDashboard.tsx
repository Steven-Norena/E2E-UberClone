import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { acceptTrip, getMyDriverTrips, getPendingTrips } from '../api/trips';
import type { Trip } from '../types';
import TripCard from '../components/TripCard';
import RouteSlip from '../components/RouteSlip';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { extractErrorMessage } from '../api/client';
import { fullName } from '../utils/format';
import { usePolling } from '../hooks/usePolling';

export default function DriverDashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState<Trip[]>([]);
  const [myTrips, setMyTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [pendingData, myData] = await Promise.all([getPendingTrips(), getMyDriverTrips()]);
      setPending(pendingData);
      setMyTrips(myData);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeTrip = myTrips.find((t) => t.status === 'IN_PROGRESS');
  const completedTrips = myTrips.filter((t) => t.status === 'COMPLETED');

  // Keep the pending list and driver availability fresh while there's no active trip.
  usePolling(loadData, 5000, !activeTrip);

  const handleAccept = async (tripId: number) => {
    setAcceptingId(tripId);
    setError(null);
    try {
      await acceptTrip(tripId);
      await refreshUser();
      navigate(`/trips/${tripId}`);
    } catch (err) {
      setError(extractErrorMessage(err));
      await loadData();
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-faint)]">Panel del conductor</p>
          <h1 className="mt-1 font-display text-2xl font-semibold">{user?.firstName} {user?.lastName}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-lg font-semibold" style={{ color: 'var(--color-amber)' }}>
              ★ {user?.rating.toFixed(1)}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">Calificación</p>
          </div>
          <span
            className="rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider"
            style={{
              backgroundColor: user?.available ? 'var(--color-mint-dim)' : 'var(--color-coral-dim)',
              color: user?.available ? 'var(--color-mint-strong)' : 'var(--color-coral-strong)',
            }}
          >
            {user?.available ? 'Disponible' : 'En viaje'}
          </span>
        </div>
      </section>

      {isLoading && <LoadingSpinner label="Cargando panel…" />}
      <ErrorAlert message={error} />

      {!isLoading && (
        <>
          {activeTrip && (
            <section>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                Viaje activo
              </h2>
              <div className="rounded-2xl border p-5" style={{ borderColor: 'var(--color-teal)', backgroundColor: 'var(--color-teal-dim)' }}>
                <div className="mb-4 flex items-center justify-between">
                  <StatusBadge status={activeTrip.status} />
                  <span className="text-sm text-[var(--color-text-muted)]">
                    Pasajero: <span className="text-[var(--color-text)]">{fullName(activeTrip.passenger)}</span>
                  </span>
                </div>
                <RouteSlip pickup={activeTrip.pickupAddress} dropoff={activeTrip.dropoffAddress} />
                <button
                  onClick={() => navigate(`/trips/${activeTrip.id}`)}
                  className="mt-4 w-full rounded-lg py-2.5 text-sm font-semibold text-[var(--color-ink)]"
                  style={{ backgroundColor: 'var(--color-teal)' }}
                >
                  Ir al detalle del viaje →
                </button>
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
              Viajes pendientes ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <EmptyState text="No hay viajes esperando conductor por ahora." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {pending.map((trip) => (
                  <div key={trip.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <StatusBadge status={trip.status} />
                      <span className="font-mono text-xs text-[var(--color-text-faint)]">#{trip.id}</span>
                    </div>
                    <RouteSlip pickup={trip.pickupAddress} dropoff={trip.dropoffAddress} compact />
                    <button
                      onClick={() => handleAccept(trip.id)}
                      disabled={!user?.available || acceptingId !== null}
                      className="mt-4 w-full rounded-lg py-2 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-50"
                      style={{ backgroundColor: 'var(--color-amber)' }}
                    >
                      {acceptingId === trip.id ? 'Aceptando…' : 'Aceptar viaje'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
              Historial de completados ({completedTrips.length})
            </h2>
            {completedTrips.length === 0 ? (
              <EmptyState text="Aún no completas ningún viaje." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {completedTrips.slice(0, 4).map((trip) => (
                  <TripCard key={trip.id} trip={trip} perspective="DRIVER" />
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
