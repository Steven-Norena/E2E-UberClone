import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { completeTrip, getTripById, rateTrip } from '../api/trips';
import type { Trip } from '../types';
import StatusBadge from '../components/StatusBadge';
import RouteSlip from '../components/RouteSlip';
import RatingStars from '../components/RatingStars';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import { extractErrorMessage } from '../api/client';
import { formatDateTime, fullName, initials } from '../utils/format';
import { usePolling } from '../hooks/usePolling';

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tripId = Number(id);
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCompleting, setIsCompleting] = useState(false);
  const [ratingValue, setRatingValue] = useState(0);
  const [comment, setComment] = useState('');
  const [isRating, setIsRating] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getTripById(tripId);
      setTrip(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    setIsLoading(true);
    load();
  }, [load]);

  const isLive = trip?.status === 'PENDING' || trip?.status === 'IN_PROGRESS';
  usePolling(load, 4000, isLive ?? false);

  if (isLoading) return <LoadingSpinner label="Cargando viaje…" />;
  if (error) return <ErrorAlert message={error} />;
  if (!trip || !user) return null;

  const isPassengerView = user.role === 'PASSENGER';
  const counterpart = isPassengerView ? trip.driver : trip.passenger;
  const counterpartLabel = isPassengerView ? 'Conductor' : 'Pasajero';

  const handleComplete = async () => {
    setIsCompleting(true);
    setError(null);
    try {
      const updated = await completeTrip(trip.id);
      setTrip(updated);
      await refreshUser();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsCompleting(false);
    }
  };

  const handleRate = async () => {
    if (ratingValue < 1) {
      setRatingError('Selecciona una calificación de 1 a 5 estrellas.');
      return;
    }
    setIsRating(true);
    setRatingError(null);
    try {
      const updated = await rateTrip(trip.id, { rating: ratingValue, comment: comment || undefined });
      setTrip(updated);
    } catch (err) {
      setRatingError(extractErrorMessage(err));
    } finally {
      setIsRating(false);
    }
  };

  const showCompleteButton = !isPassengerView && trip.status === 'IN_PROGRESS';
  const showRatingForm = isPassengerView && trip.status === 'COMPLETED' && trip.passengerRating === null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <button
        onClick={() => navigate(-1)}
        className="w-fit font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        ← Volver
      </button>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <div className="mb-5 flex items-center justify-between">
          <StatusBadge status={trip.status} />
          <span className="font-mono text-xs text-[var(--color-text-faint)]">Viaje #{trip.id}</span>
        </div>

        <RouteSlip pickup={trip.pickupAddress} dropoff={trip.dropoffAddress} />

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--color-border-soft)] pt-4 font-mono text-xs">
          <div>
            <dt className="text-[var(--color-text-faint)] uppercase tracking-wider">Solicitado</dt>
            <dd className="mt-1 text-[var(--color-text)]">{formatDateTime(trip.requestedAt)}</dd>
          </div>
          <div>
            <dt className="text-[var(--color-text-faint)] uppercase tracking-wider">Aceptado</dt>
            <dd className="mt-1 text-[var(--color-text)]">{formatDateTime(trip.acceptedAt)}</dd>
          </div>
          <div>
            <dt className="text-[var(--color-text-faint)] uppercase tracking-wider">Completado</dt>
            <dd className="mt-1 text-[var(--color-text)]">{formatDateTime(trip.completedAt)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">{counterpartLabel}</h2>
        {counterpart ? (
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-full font-mono text-sm font-semibold text-[var(--color-ink)]"
              style={{ backgroundColor: isPassengerView ? 'var(--color-teal)' : 'var(--color-amber)' }}
            >
              {initials(counterpart)}
            </span>
            <div>
              <p className="text-[var(--color-text)]">{fullName(counterpart)}</p>
              {isPassengerView && (
                <p className="font-mono text-xs text-[var(--color-text-faint)]">★ {counterpart.rating.toFixed(1)}</p>
              )}
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-sm text-[var(--color-text-faint)]">
            <span className="h-1.5 w-1.5 rounded-full dot-pulse" style={{ backgroundColor: 'var(--color-amber)' }} />
            Buscando conductor disponible…
          </p>
        )}
      </section>

      {error && <ErrorAlert message={error} />}

      {showCompleteButton && (
        <button
          onClick={handleComplete}
          disabled={isCompleting}
          className="rounded-lg py-3 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-60"
          style={{ backgroundColor: 'var(--color-teal)' }}
        >
          {isCompleting ? 'Completando…' : 'Completar viaje'}
        </button>
      )}

      {showRatingForm && (
        <section className="rounded-2xl border p-6" style={{ borderColor: 'var(--color-amber)', backgroundColor: 'var(--color-amber-dim)' }}>
          <h2 className="mb-1 font-display text-lg font-semibold">¿Cómo estuvo tu viaje?</h2>
          <p className="mb-4 text-sm text-[var(--color-text-muted)]">Califica a {fullName(trip.driver)} del 1 al 5.</p>
          <ErrorAlert message={ratingError} />
          <div className="my-4">
            <RatingStars value={ratingValue} onChange={setRatingValue} size="lg" />
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Comentario opcional…"
            rows={3}
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-amber)]"
          />
          <button
            onClick={handleRate}
            disabled={isRating}
            className="mt-4 w-full rounded-lg py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-opacity disabled:opacity-60"
            style={{ backgroundColor: 'var(--color-amber)' }}
          >
            {isRating ? 'Enviando…' : 'Enviar calificación'}
          </button>
        </section>
      )}

      {isPassengerView && trip.status === 'COMPLETED' && trip.passengerRating !== null && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-[var(--color-text-muted)]">Tu calificación</h2>
          <RatingStars value={trip.passengerRating} readOnly />
          {trip.ratingComment && <p className="mt-2 text-sm text-[var(--color-text-muted)]">“{trip.ratingComment}”</p>}
        </section>
      )}

      {!isPassengerView && trip.status === 'COMPLETED' && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
          <p className="font-display text-lg font-semibold" style={{ color: 'var(--color-mint-strong)' }}>
            Viaje completado
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {trip.passengerRating ? `El pasajero te calificó con ${trip.passengerRating} ★` : 'Esperando la calificación del pasajero.'}
          </p>
        </section>
      )}
    </div>
  );
}
