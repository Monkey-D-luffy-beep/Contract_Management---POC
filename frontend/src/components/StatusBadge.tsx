import { cn, statusColors } from '../lib/utils';
import type { SOWStatus } from '../types';

interface StatusBadgeProps {
  status: SOWStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const colors = statusColors[status];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        colors.bg,
        colors.text,
        colors.border,
        className
      )}
    >
      {status}
    </span>
  );
}
