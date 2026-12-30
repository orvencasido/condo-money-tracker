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
  queue: 'condo_tracker_sync_queue_v1',
};

type SyncOp =
  | { id: string; entity: 'to_pay'; action: 'upsert'; payload: ToPayItem }
  | {
      id: string;
      entity: 'to_pay';
      action: 'update';
      recordId: string;
      patch: Partial<Omit<ToPayItem, 'id'>>;
    }
  | { id: string; entity: 'to_pay'; action: 'delete'; recordId: string }
  | { id: string; entity: 'week'; action: 'upsert'; payload: WeekSheet }
  | {
      id: string;
      entity: 'week';
      action: 'rename';
      recordId: string;
      name: string;
    }
  | { id: string; entity: 'week'; action: 'delete'; recordId: string }
  | { id: string; entity: 'expense'; action: 'upsert'; payload: WeeklyExpense }
  | {
      id: string;
      entity: 'expense';
      action: 'update';
      recordId: string;
      patch: Partial<Omit<WeeklyExpense, 'id'>>;
    }
  | { id: string; entity: 'expense'; action: 'delete'; recordId: string };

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

function readQueue(): SyncOp[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LS_KEYS.queue);
    if (!raw) return [];
    return JSON.parse(raw) as SyncOp[];
  } catch {
    return [];
  }
}

function writeQueue(ops: SyncOp[]): void {
  writeLocal(LS_KEYS.queue, ops);
}

function enqueueOp(op: SyncOp): void {
  const queue = readQueue();
  writeQueue([...queue, op]);
}

export function getPendingSyncCount(): number {
  return readQueue().length;
}

function isBrowserOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

function isNetworkError(err: unknown): boolean {
  if (!isBrowserOnline()) return true;
  const msg =
    err instanceof Error
      ? err.message.toLowerCase()
      : String(err).toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    msg.includes('fetch failed') ||
    msg.includes('offline')
  );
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

function sortWeeksNewestFirst(weeks: WeekSheet[]): WeekSheet[] {
  return [...weeks].sort((a, b) => b.sort_order - a.sort_order);
}

export interface TrackerSnapshot {
  toPayItems: ToPayItem[];
  weeks: WeekSheet[];
  expenses: WeeklyExpense[];
  source: 'supabase' | 'local';
  offlineFallback?: boolean;
  pendingCount: number;
}

export interface SyncResult {
  syncedCount: number;
  remainingCount: number;
}

async function executeOpOnSupabase(op: SyncOp): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;

  if (op.entity === 'to_pay') {
    if (op.action === 'upsert') {
      const { error } = await sb.from('to_pay_items').upsert(
        {
          id: op.payload.id,
          name: op.payload.name,
          amount: op.payload.amount,
          due_date: op.payload.due_date,
          is_paid: op.payload.is_paid,
          date_paid: op.payload.date_paid,
        },
        { onConflict: 'id' }
      );
      if (error) throw new Error(error.message);
    } else if (op.action === 'update') {
      const { error } = await sb
        .from('to_pay_items')
        .update({ ...op.patch, updated_at: new Date().toISOString() })
        .eq('id', op.recordId);
      if (error) throw new Error(error.message);
    } else if (op.action === 'delete') {
      const { error } = await sb
        .from('to_pay_items')
        .delete()
        .eq('id', op.recordId);
      if (error) throw new Error(error.message);
    }
    return;
  }

  if (op.entity === 'week') {
    if (op.action === 'upsert') {
      const { error } = await sb.from('weeks').upsert(
        {
          id: op.payload.id,
          name: op.payload.name,
          sort_order: op.payload.sort_order,
        },
        { onConflict: 'id' }
      );
      if (error) throw new Error(error.message);
    } else if (op.action === 'rename') {
      const { error } = await sb
        .from('weeks')
        .update({ name: op.name })
        .eq('id', op.recordId);
      if (error) throw new Error(error.message);
    } else if (op.action === 'delete') {
      const { error } = await sb.from('weeks').delete().eq('id', op.recordId);
      if (error) throw new Error(error.message);
    }
    return;
  }

  if (op.entity === 'expense') {
    if (op.action === 'upsert') {
      const { error } = await sb.from('weekly_expenses').upsert(
        {
          id: op.payload.id,
          week_id: op.payload.week_id,
          name: op.payload.name,
          amount: op.payload.amount,
          paid_by: op.payload.paid_by,
          mode_of_payment: op.payload.mode_of_payment,
          expense_date: op.payload.expense_date,
          date_label: op.payload.date_label,
        },
        { onConflict: 'id' }
      );
      if (error) throw new Error(error.message);
    } else if (op.action === 'update') {
      const { error } = await sb
        .from('weekly_expenses')
        .update({ ...op.patch, updated_at: new Date().toISOString() })
        .eq('id', op.recordId);
      if (error) throw new Error(error.message);
    } else if (op.action === 'delete') {
      const { error } = await sb
        .from('weekly_expenses')
        .delete()
        .eq('id', op.recordId);
      if (error) throw new Error(error.message);
    }
  }
}

let inFlightSync: Promise<SyncResult> | null = null;

export async function syncPendingQueue(): Promise<SyncResult> {
  if (!isSupabaseConfigured || !isBrowserOnline()) {
    return { syncedCount: 0, remainingCount: readQueue().length };
  }
  if (inFlightSync) return inFlightSync;

  inFlightSync = (async () => {
    const queue = readQueue();
    if (queue.length === 0) {
      return { syncedCount: 0, remainingCount: 0 };
    }

    let syncedCount = 0;
    const remaining: SyncOp[] = [];

    for (let i = 0; i < queue.length; i++) {
      const op = queue[i];
      try {
        await executeOpOnSupabase(op);
        syncedCount += 1;
      } catch (err) {
        if (isNetworkError(err)) {
          // Stop replaying and keep this + subsequent ops in order
          remaining.push(...queue.slice(i));
          break;
        }
        // Keep failed non-network op? Drop only if record missing; otherwise stop
        remaining.push(...queue.slice(i));
        break;
      }
    }

    writeQueue(remaining);
    return { syncedCount, remainingCount: remaining.length };
  })();

  try {
    return await inFlightSync;
  } finally {
    inFlightSync = null;
  }
}

function getLocalSnapshot(
  source: 'supabase' | 'local',
  offlineFallback = false
): TrackerSnapshot {
  const localWeeks = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
  return {
    toPayItems: readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS),
    weeks: sortWeeksNewestFirst(localWeeks),
    expenses: readLocal<WeeklyExpense[]>(
      LS_KEYS.expenses,
      SEED_WEEKLY_EXPENSES
    ),
    source,
    offlineFallback,
    pendingCount: readQueue().length,
  };
}

export async function fetchAllData(): Promise<TrackerSnapshot> {
  const sb = getSupabaseClient();
  if (!sb || !isSupabaseConfigured) {
    return getLocalSnapshot('local', false);
  }

  if (!isBrowserOnline()) {
    return getLocalSnapshot('supabase', true);
  }

  // Always flush any offline-created mutations before pulling remote state
  await syncPendingQueue();

  // If queue still has unsynced items, keep local state so nothing is overwritten
  if (readQueue().length > 0) {
    return getLocalSnapshot('supabase', true);
  }

  try {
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

    const toPayItems: ToPayItem[] = (toPayRes.data || []).map((row) => ({
      ...row,
      amount: row.amount === null ? null : Number(row.amount),
    }));
    const weeks = (weeksRes.data || []) as WeekSheet[];
    const expenses: WeeklyExpense[] = (expRes.data || []).map((row) => ({
      ...row,
      amount: Number(row.amount),
    }));

    // Cache latest remote snapshot locally for offline access
    writeLocal(LS_KEYS.toPay, toPayItems);
    writeLocal(LS_KEYS.weeks, weeks);
    writeLocal(LS_KEYS.expenses, expenses);

    return {
      toPayItems,
      weeks,
      expenses,
      source: 'supabase',
      offlineFallback: false,
      pendingCount: 0,
    };
  } catch (err) {
    if (isNetworkError(err)) {
      return getLocalSnapshot('supabase', true);
    }
    throw err;
  }
}

// ============================================================================
// To Pay CRUD (offline-first with automatic queue)
// ============================================================================

export async function addToPayItem(
  input: Omit<ToPayItem, 'id' | 'created_at' | 'updated_at'>
): Promise<{ item: ToPayItem; queued: boolean }> {
  const item: ToPayItem = { ...input, id: createId() };
  const existing = readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS);
  writeLocal(LS_KEYS.toPay, [...existing, item]);

  const sb = getSupabaseClient();
  if (!sb) return { item, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'to_pay',
    action: 'upsert',
    payload: item,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { item, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { item, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { item, queued: true };
    }
    throw err;
  }
}

export async function updateToPayItem(
  id: string,
  patch: Partial<Omit<ToPayItem, 'id'>>
): Promise<{ item: ToPayItem; queued: boolean }> {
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

  const sb = getSupabaseClient();
  if (!sb) return { item: updated, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'to_pay',
    action: 'update',
    recordId: id,
    patch,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { item: updated, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { item: updated, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { item: updated, queued: true };
    }
    throw err;
  }
}

export async function deleteToPayItem(id: string): Promise<{ queued: boolean }> {
  const existing = readLocal<ToPayItem[]>(LS_KEYS.toPay, SEED_TO_PAY_ITEMS);
  writeLocal(
    LS_KEYS.toPay,
    existing.filter((item) => item.id !== id)
  );

  const sb = getSupabaseClient();
  if (!sb) return { queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'to_pay',
    action: 'delete',
    recordId: id,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { queued: true };
    }
    throw err;
  }
}

// ============================================================================
// Weeks CRUD (offline-first with automatic queue)
// ============================================================================

export async function addWeekSheet(
  name: string,
  sortOrder: number
): Promise<{ week: WeekSheet; queued: boolean }> {
  const week: WeekSheet = {
    id: createId(),
    name,
    sort_order: sortOrder,
  };
  const existing = readLocal<WeekSheet[]>(LS_KEYS.weeks, SEED_WEEKS);
  writeLocal(LS_KEYS.weeks, sortWeeksNewestFirst([week, ...existing]));

  const sb = getSupabaseClient();
  if (!sb) return { week, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'week',
    action: 'upsert',
    payload: week,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { week, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { week, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { week, queued: true };
    }
    throw err;
  }
}

export async function renameWeekSheet(
  id: string,
  name: string
): Promise<{ week: WeekSheet; queued: boolean }> {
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

  const sb = getSupabaseClient();
  if (!sb) return { week: updated, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'week',
    action: 'rename',
    recordId: id,
    name,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { week: updated, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { week: updated, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { week: updated, queued: true };
    }
    throw err;
  }
}

export async function deleteWeekSheet(id: string): Promise<{ queued: boolean }> {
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

  const sb = getSupabaseClient();
  if (!sb) return { queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'week',
    action: 'delete',
    recordId: id,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { queued: true };
    }
    throw err;
  }
}

// ============================================================================
// Weekly Expenses CRUD (offline-first with automatic queue)
// ============================================================================

export async function addWeeklyExpense(
  input: Omit<WeeklyExpense, 'id' | 'created_at' | 'updated_at'>
): Promise<{ expense: WeeklyExpense; queued: boolean }> {
  const expense: WeeklyExpense = { ...input, id: createId() };
  const existing = readLocal<WeeklyExpense[]>(
    LS_KEYS.expenses,
    SEED_WEEKLY_EXPENSES
  );
  writeLocal(LS_KEYS.expenses, [...existing, expense]);

  const sb = getSupabaseClient();
  if (!sb) return { expense, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'expense',
    action: 'upsert',
    payload: expense,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { expense, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { expense, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { expense, queued: true };
    }
    throw err;
  }
}

export async function updateWeeklyExpense(
  id: string,
  patch: Partial<Omit<WeeklyExpense, 'id'>>
): Promise<{ expense: WeeklyExpense; queued: boolean }> {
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

  const sb = getSupabaseClient();
  if (!sb) return { expense: updated, queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'expense',
    action: 'update',
    recordId: id,
    patch,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { expense: updated, queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { expense: updated, queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { expense: updated, queued: true };
    }
    throw err;
  }
}

export async function deleteWeeklyExpense(
  id: string
): Promise<{ queued: boolean }> {
  const existing = readLocal<WeeklyExpense[]>(
    LS_KEYS.expenses,
    SEED_WEEKLY_EXPENSES
  );
  writeLocal(
    LS_KEYS.expenses,
    existing.filter((e) => e.id !== id)
  );

  const sb = getSupabaseClient();
  if (!sb) return { queued: false };

  const op: SyncOp = {
    id: createId(),
    entity: 'expense',
    action: 'delete',
    recordId: id,
  };

  if (!isBrowserOnline() || readQueue().length > 0) {
    enqueueOp(op);
    return { queued: true };
  }

  try {
    await executeOpOnSupabase(op);
    return { queued: false };
  } catch (err) {
    if (isNetworkError(err)) {
      enqueueOp(op);
      return { queued: true };
    }
    throw err;
  }
}
