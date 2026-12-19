import { BobbyMascot } from './BobbyMascot';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        border: '2px dashed var(--shelf-300)',
        backgroundColor: 'var(--surface)',
      }}
    >
      <BobbyMascot mood="sad" size={120} />
      <h3
        style={{
          marginBlockStart: 'var(--space-3)',
          fontSize: 'var(--fs-lg)',
          fontWeight: 800,
          color: 'var(--ink)',
        }}
      >
        {title}
      </h3>
      {description && (
        <p
          style={{
            marginBlockStart: 'var(--space-1)',
            fontSize: 'var(--fs-sm)',
            color: 'var(--ink-muted)',
            maxWidth: '40ch',
          }}
        >
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div style={{ marginBlockStart: 'var(--space-4)' }}>
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
