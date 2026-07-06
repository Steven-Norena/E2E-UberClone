import type { TripStatus } from '../types';

const STATUS_CONFIG: Record<TripStatus, { label: string; color: string; bg: string; pulse: boolean }> = {
  PENDING: {
    label: 'Buscando conductor',
    color: 'var(--color-amber-strong)',
    bg: 'var(--color-amber-dim)',
    pulse: true,
  },
  IN_PROGRESS: {
    label: 'En curso',
    color: 'var(--color-teal-strong)',
    bg: 'var(--color-teal-dim)',
    pulse: true,
  },
  COMPLETED: {
    label: 'Completado',
    color: 'var(--color-mint-strong)',
    bg: 'var(--color-mint-dim)',
    pulse: false,
  },
};

export default function StatusBadge({ status }: { status: TripStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider"
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${cfg.pulse ? 'dot-pulse' : ''}`}
        style={{ backgroundColor: cfg.color }}
      />
      {cfg.label}
    </span>
  );
}
