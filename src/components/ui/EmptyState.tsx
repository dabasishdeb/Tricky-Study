import React from 'react';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[var(--border-strong)] rounded-[var(--radius-lg)] bg-[var(--bg-secondary)]/50">
      <div className="w-12 h-12 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--text-muted)] max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
}
