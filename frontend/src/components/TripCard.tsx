import { Link } from 'react-router-dom';
import type { Trip } from '../types';
import StatusBadge from './StatusBadge';
import RouteSlip from './RouteSlip';
import { formatDateTime, fullName } from '../utils/format';

export default function TripCard({ trip, perspective }: { trip: Trip; perspective: 'PASSENGER' | 'DRIVER' }) {
  const counterpart = perspective === 'PASSENGER' ? trip.driver : trip.passenger;
  const counterpartLabel = perspective === 'PASSENGER' ? 'Conductor' : 'Pasajero';

  return (
    <Link
      to={`/trips/${trip.id}`}
      className="group block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-amber)]/60 hover:bg-[var(--color-surface-hover)]"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <StatusBadge status={trip.status} />
        <span className="font-mono text-xs text-[var(--color-text-faint)]">
          #{trip.id} · {formatDateTime(trip.requestedAt)}
        </span>
      </div>

      <RouteSlip pickup={trip.pickupAddress} dropoff={trip.dropoffAddress} compact />

      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-soft)] pt-3">
        <p className="text-xs text-[var(--color-text-muted)]">
          {counterpartLabel}: <span className="text-[var(--color-text)]">{counterpart ? fullName(counterpart) : 'Sin asignar'}</span>
        </p>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-text-faint)] transition-colors group-hover:text-[var(--color-amber)]">
          Ver detalle →
        </span>
      </div>
    </Link>
  );
}
