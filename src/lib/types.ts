export interface ToPayItem {
  id: string;
  name: string;
  amount: number | null;
  due_date: string | null;
  is_paid: boolean;
  date_paid: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WeekSheet {
  id: string;
  name: string;
  sort_order: number;
  created_at?: string;
}

export interface WeeklyExpense {
  id: string;
  week_id: string;
  name: string;
  amount: number;
  paid_by: string | null;
  mode_of_payment: string | null;
  expense_date: string | null;
  date_label: string | null;
  created_at?: string;
  updated_at?: string;
}

export const PAID_BY_PRESETS = [
  'Adrianne',
  'Orven',
  'Adrianne & Orven',
  'Others',
] as const;

export const PAYMENT_MODE_PRESETS = [
  'GCash',
  'Cash',
  'Maribank',
  'Metrobank',
  'BPI',
  'Maya',
  'Other',
] as const;

export function formatPHP(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDisplayDate(
  isoDate: string | null,
  fallbackLabel?: string | null
): string {
  if (isoDate) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  if (fallbackLabel && fallbackLabel.trim()) {
    return fallbackLabel.trim();
  }
  return 'No date';
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
