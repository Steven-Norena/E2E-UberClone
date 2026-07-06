import type { ReactNode } from 'react';

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center dispatch-grid px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-base font-bold text-[var(--color-ink)]"
            style={{ backgroundColor: 'var(--color-amber)' }}
          >
            R
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">RUTA</span>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.6)]">
          <h1 className="font-display text-2xl font-semibold text-[var(--color-text)]">{title}</h1>
          <p className="mb-6 mt-1.5 text-sm text-[var(--color-text-muted)]">{subtitle}</p>
          {children}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-wider text-[var(--color-text-faint)]">
          CS2031 · Uber Clone Lab
        </p>
      </div>
    </div>
  );
}
