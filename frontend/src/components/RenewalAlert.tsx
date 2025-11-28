import { AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react';
import { cn, getDaysUntilExpiry, getExpiryStatus } from '../lib/utils';

interface RenewalAlertProps {
  endDate: string;
  className?: string;
}

export function RenewalAlert({ endDate, className }: RenewalAlertProps) {
  const daysUntilExpiry = getDaysUntilExpiry(endDate);
  const expiryStatus = getExpiryStatus(daysUntilExpiry);

  if (expiryStatus === 'ok') return null;

  const config = {
    expired: {
      icon: XCircle,
      bg: 'bg-red-100',
      text: 'text-red-700',
      border: 'border-red-300',
      label: 'EXPIRED',
    },
    critical: {
      icon: AlertTriangle,
      bg: 'bg-red-100',
      text: 'text-red-700',
      border: 'border-red-300',
      label: `EXPIRES IN ${daysUntilExpiry} DAYS`,
    },
    warning: {
      icon: Clock,
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      border: 'border-amber-300',
      label: `EXPIRES IN ${daysUntilExpiry} DAYS`,
    },
    ok: {
      icon: CheckCircle,
      bg: 'bg-green-100',
      text: 'text-green-700',
      border: 'border-green-300',
      label: 'Active',
    },
  };

  const { icon: Icon, bg, text, border, label } = config[expiryStatus];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
        bg,
        text,
        border,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}
