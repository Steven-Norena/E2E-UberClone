export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function fullName(person: { firstName: string; lastName: string } | null | undefined): string {
  if (!person) return '—';
  return `${person.firstName} ${person.lastName}`;
}

export function initials(person: { firstName: string; lastName: string } | null | undefined): string {
  if (!person) return '?';
  return `${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`.toUpperCase();
}
