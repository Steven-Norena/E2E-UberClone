interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
}

const SIZE_MAP = { sm: 'text-sm', md: 'text-xl', lg: 'text-3xl' };

export default function RatingStars({ value, onChange, size = 'md', readOnly = false }: Props) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className={`inline-flex gap-1 ${SIZE_MAP[size]}`}>
      {stars.map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(star)}
            aria-label={`${star} estrella${star > 1 ? 's' : ''}`}
            className={`leading-none transition-transform ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
            style={{ color: filled ? 'var(--color-amber)' : 'var(--color-border)' }}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
