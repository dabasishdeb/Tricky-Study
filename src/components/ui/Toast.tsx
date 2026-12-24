import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastProps {
  message: string;
  type?: 'success' | 'warning' | 'info';
  onClose?: () => void;
}

const toastStyles = {
  success: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/30',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/30',
  info: 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/30',
};

const toastIcons = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

export function Toast({ message, type = 'info', onClose }: ToastProps) {
  const Icon = toastIcons[type];
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-3 px-4 py-3 rounded-[var(--radius-md)] border shadow-[var(--shadow-md)] text-sm font-medium ${toastStyles[type]}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="p-0.5 rounded hover:opacity-75 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
