export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  color?: 'accent' | 'success' | 'warning';
  className?: string;
}

const barColors = {
  accent: 'bg-[var(--accent-primary)]',
  success: 'bg-[var(--success)]',
  warning: 'bg-[var(--warning)]',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  color = 'accent',
  className = '',
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
          {label && <span>{label}</span>}
          {showValue && <span>{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-2.5 rounded-[var(--radius-full)] bg-[var(--bg-tertiary)] overflow-hidden"
      >
        <div
          className={`h-full rounded-[var(--radius-full)] transition-all duration-300 ${barColors[color]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
