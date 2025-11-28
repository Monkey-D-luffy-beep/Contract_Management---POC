import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { SOWStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const statusColors: Record<SOWStatus, { bg: string; text: string; border: string }> = {
  'Started': { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  'Reviewed': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
  'Approved': { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
  'Sent for Signature': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
  'Signed by Client': { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300' },
  'Signed by BairesDev': { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-300' },
  'Completed': { bg: 'bg-green-200', text: 'text-green-800', border: 'border-green-400' },
};

export const allStatuses: SOWStatus[] = [
  'Started',
  'Reviewed',
  'Approved',
  'Sent for Signature',
  'Signed by Client',
  'Signed by BairesDev',
  'Completed',
];

export function formatDate(dateString: string): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function getDaysUntilExpiry(endDate: string): number {
  const end = new Date(endDate);
  const today = new Date();
  const diffTime = end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function getExpiryStatus(daysUntilExpiry: number): 'expired' | 'critical' | 'warning' | 'ok' {
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 7) return 'critical';
  if (daysUntilExpiry <= 30) return 'warning';
  return 'ok';
}
