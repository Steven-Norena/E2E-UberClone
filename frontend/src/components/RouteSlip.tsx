interface Props {
  pickup: string;
  dropoff: string;
  compact?: boolean;
}

export default function RouteSlip({ pickup, dropoff, compact = false }: Props) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center pt-1">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full border-2"
          style={{ borderColor: 'var(--color-amber)' }}
        />
        <span className={`route-line w-px flex-1 ${compact ? 'my-1' : 'my-1.5'}`} style={{ minHeight: compact ? 16 : 24 }} />
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
          style={{ backgroundColor: 'var(--color-teal)' }}
        />
      </div>
      <div className={`flex flex-1 flex-col ${compact ? 'gap-2.5' : 'gap-4'}`}>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">Origen</p>
          <p className={`text-[var(--color-text)] ${compact ? 'text-sm' : 'text-base'}`}>{pickup}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">Destino</p>
          <p className={`text-[var(--color-text)] ${compact ? 'text-sm' : 'text-base'}`}>{dropoff}</p>
        </div>
      </div>
    </div>
  );
}
