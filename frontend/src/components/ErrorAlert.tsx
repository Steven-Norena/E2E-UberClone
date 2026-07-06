export default function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border px-4 py-3 text-sm"
      style={{
        borderColor: 'var(--color-coral)',
        backgroundColor: 'var(--color-coral-dim)',
        color: 'var(--color-coral-strong)',
      }}
    >
      <span className="mt-0.5 font-mono text-xs">✕</span>
      <span>{message}</span>
    </div>
  );
}
