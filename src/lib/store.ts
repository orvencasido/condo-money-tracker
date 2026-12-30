import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import {
  SEED_TO_PAY_ITEMS,
  SEED_WEEKLY_EXPENSES,
  SEED_WEEKS,
} from './seedData';
import type { ToPayItem, WeekSheet, WeeklyExpense } from './types';

const LS_KEYS = {
  toPay: 'condo_tracker_to_pay_v1',
  weeks: 'condo_tracker_weeks_v1',
  expenses: 'condo_tracker_expenses_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface TrackerSnapshot {
  toPayItems: ToPayItem[];
  weeks: WeekSheet[];
  expenses: WeeklyExpense[];
  source: 'supabase' | 'local';
}

export async function fetchAllData(): Promise<TrackerSnapshot> {
  const sb = getSupabaseClient();
  if (!sb || !isSupabaseConfigured) {
    const localWeeks = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
    const sortedWeeks = [...localWeeks].sort(
      (a, b) => b.sort_order - a.sort_order
    );
    return {
      toPayItems: readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS),
      weeks: sortedWeeks,
      expenses: readLocal<WeeklyExpense[]>(
        LS_KEYS.expenses,
        SEED_WEEKLY_EXPENSES
      ),
      source: 'local',
    };
  }

  const [toPayRes, weeksRes, expRes] = await Promise.all([
    sb
      .from('to_pay_items')
      .select('*')
      .order('is_paid', { ascending: true })
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true }),
    sb
      .from('weeks')
      .select('*')
      .order('sort_order', { ascending: false })
      .order('created_at', { ascending: false }),
    sb
      .from('weekly_expenses')
      .select('*')
      .order('expense_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true }),
  ]);

  if (toPayRes.error) throw new Error(toPayRes.error.message);
  if (weeksRes.error) throw new Error(weeksRes.error.message);
  if (expRes.error) throw new Error(expRes.error.message);

  return {
    toPayItems: (toPayRes.data || []).map((row) => ({
      ...row,
      amount: row.amount === null ? null : Number(row.amount),
    })),
    weeks: (weeksRes.data || []) as WeekSheet[],
    expenses: (expRes.data || []).map((row) => ({
      ...row,
      amount: Number(row.amount),
    })),
    source: 'supabase',
  };
}

// ============================================================================
// To Pay CRUD
// ============================================================================

export async function addToPayItem(
  input: Omit<ToPayItem, 'id' | 'created_at' | 'updated_at'>
): Promise<ToPayItem> {
  const sb = getSupabaseClient();
  if (!sb) {
    const item: ToPayItem = { ...input, id: createId() };
    const existing = readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS);
    writeLocal(LS_KEYS.toPay, [...existing, item]);
    return item;
  }

  const { data, error } = await sb
    .from('to_pay_items')
    .insert({
      name: input.name,
      amount: input.amount,
      due_date: input.due_date,
      is_paid: input.is_paid,
      date_paid: input.date_paid,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    amount: data.amount === null ? null : Number(data.amount),
  };
}

export async function updateToPayItem(
  id: string,
  patch: Partial<Omit<ToPayItem, 'id'>>
): Promise<ToPayItem> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existing = readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS);
    let updated: ToPayItem | null = null;
    const next = existing.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...patch };
        return updated;
      }
      return item;
    });
    writeLocal(LS_KEYS.toPay, next);
    if (!updated) throw new Error('Item not found');
    return updated;
  }

  const { data, error } = await sb
    .from('to_pay_items')
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    amount: data.amount === null ? null : Number(data.amount),
  };
}

export async function deleteToPayItem(id: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existing = readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS);
    writeLocal(
      LS_KEYS.toPay,
      existing.filter((item) => item.id !== id)
    );
    return;
  }

  const { error } = await sb.from('to_pay_items').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Weeks CRUD
// ============================================================================

export async function addWeekSheet(
  name: string,
  sortOrder: number
): Promise<WeekSheet> {
  const sb = getSupabaseClient();
  if (!sb) {
    const week: WeekSheet = {
      id: createId(),
      name,
      sort_order: sortOrder,
    };
    const existing = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
    writeLocal(LS_KEYS.weeks, [...existing, week]);
    return week;
  }

  const { data, error } = await sb
    .from('weeks')
    .insert({ name, sort_order: sortOrder })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as WeekSheet;
}

export async function renameWeekSheet(
  id: string,
  name: string
): Promise<WeekSheet> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existing = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
    let updated: WeekSheet | null = null;
    const next = existing.map((w) => {
      if (w.id === id) {
        updated = { ...w, name };
        return updated;
      }
      return w;
    });
    writeLocal(LS_KEYS.weeks, next);
    if (!updated) throw new Error('Week not found');
    return updated;
  }

  const { data, error } = await sb
    .from('weeks')
    .update({ name })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as WeekSheet;
}

export async function deleteWeekSheet(id: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existingWeeks = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
    const existingExp = readLocal<WeeklyExpense[]>(
      LS_KEYS.expenses,
      SEED_WEEKLY_EXPENSES
    );
    writeLocal(
      LS_KEYS.weeks,
      existingWeeks.filter((w) => w.id !== id)
    );
    writeLocal(
      LS_KEYS.expenses,
      existingExp.filter((e) => e.week_id !== id)
    );
    return;
  }

  const { error } = await sb.from('weeks').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// Weekly Expenses CRUD
// ============================================================================

export async function addWeeklyExpense(
  input: Omit<WeeklyExpense, 'id' | 'created_at' | 'updated_at'>
): Promise<WeeklyExpense> {
  const sb = getSupabaseClient();
  if (!sb) {
    const expense: WeeklyExpense = { ...input, id: createId() };
    const existing = readLocal<WeeklyExpense[]>(
      LS_KEYS.expenses,
      SEED_WEEKLY_EXPENSES
    );
    writeLocal(LS_KEYS.expenses, [...existing, expense]);
    return expense;
  }

  const { data, error } = await sb
    .from('weekly_expenses')
    .insert({
      week_id: input.week_id,
      name: input.name,
      amount: input.amount,
      paid_by: input.paid_by,
      mode_of_payment: input.mode_of_payment,
      expense_date: input.expense_date,
      date_label: input.date_label,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    amount: Number(data.amount),
  };
}

export async function updateWeeklyExpense(
  id: string,
  patch: Partial<Omit<WeeklyExpense, 'id'>>
): Promise<WeeklyExpense> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existing = readLocal<WeeklyExpense[]>(
      LS_KEYS.expenses,
      SEED_WEEKLY_EXPENSES
    );
    let updated: WeeklyExpense | null = null;
    const next = existing.map((e) => {
      if (e.id === id) {
        updated = { ...e, ...patch };
        return updated;
      }
      return e;
    });
    writeLocal(LS_KEYS.expenses, next);
    if (!updated) throw new Error('Expense not found');
    return updated;
  }

  const { data, error } = await sb
    .from('weekly_expenses')
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    amount: Number(data.amount),
  };
}

export async function deleteWeeklyExpense(id: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) {
    const existing = readLocal<WeeklyExpense[]>(
      LS_KEYS.expenses,
      SEED_WEEKLY_EXPENSES
    );
    writeLocal(
      LS_KEYS.expenses,
      existing.filter((e) => e.id !== id)
    );
    return;
  }

  const { error } = await sb.from('weekly_expenses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
