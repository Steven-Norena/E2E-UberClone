export default function LoadingSpinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-[var(--color-text-muted)]">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)]"
        style={{ borderTopColor: 'var(--color-amber)' }}
      />
      <p className="font-mono text-xs uppercase tracking-wider">{label}</p>
    </div>
  );
}
