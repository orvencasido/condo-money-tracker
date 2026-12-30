'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CalendarRange,
  CheckCircle2,
  Leaf,
  Lock,
  RefreshCw,
} from 'lucide-react';
import {
  addToPayItem,
  addWeekSheet,
  addWeeklyExpense,
  deleteToPayItem,
  deleteWeekSheet,
  deleteWeeklyExpense,
  fetchAllData,
  renameWeekSheet,
  updateToPayItem,
  updateWeeklyExpense,
} from '@/lib/store';
import type { ToPayItem, WeekSheet, WeeklyExpense } from '@/lib/types';
import { PinLockScreen } from './PinLockScreen';
import { ToPayView } from './ToPayView';
import { WeeklyView } from './WeeklyView';

const PIN_SESSION_KEY = 'condo_tracker_unlocked_v1';
const EXPECTED_PIN = (process.env.NEXT_PUBLIC_APP_PIN || '1234').trim();

type ActiveTab = 'to-pay' | 'weekly';

export function MoneyTrackerApp() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [tab, setTab] = useState<ActiveTab>('to-pay');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [source, setSource] = useState<'supabase' | 'local'>('local');
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const [toPayItems, setToPayItems] = useState<ToPayItem[]>([]);
  const [weeks, setWeeks] = useState<WeekSheet[]>([]);
  const [expenses, setExpenses] = useState<WeeklyExpense[]>([]);
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PIN_SESSION_KEY);
      setUnlocked(saved === 'true');
    } catch {
      setUnlocked(false);
    }
  }, []);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const snap = await fetchAllData();
        setToPayItems(snap.toPayItems);
        setWeeks(snap.weeks);
        setExpenses(snap.expenses);
        setSource(snap.source);
        setSelectedWeekId((curr) => {
          if (curr && snap.weeks.some((w) => w.id === curr)) return curr;
          return snap.weeks[snap.weeks.length - 1]?.id || null;
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load data';
        showToast(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (unlocked) {
      loadData(false);
    }
  }, [unlocked, loadData]);

  const handleUnlock = () => {
    try {
      window.localStorage.setItem(PIN_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
    setUnlocked(true);
  };

  const handleLock = () => {
    try {
      window.localStorage.removeItem(PIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setUnlocked(false);
  };

  // To Pay handlers
  const handleAddToPay = async (
    input: Omit<ToPayItem, 'id' | 'created_at' | 'updated_at'>
  ) => {
    const created = await addToPayItem(input);
    setToPayItems((prev) => [...prev, created]);
    showToast(`Added "${created.name}"`);
  };

  const handleUpdateToPay = async (
    id: string,
    patch: Partial<Omit<ToPayItem, 'id'>>
  ) => {
    const updated = await updateToPayItem(id, patch);
    setToPayItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
  };

  const handleDeleteToPay = async (id: string) => {
    await deleteToPayItem(id);
    setToPayItems((prev) => prev.filter((i) => i.id !== id));
    showToast('Bill deleted');
  };

  // Week handlers
  const handleAddWeek = async (name: string) => {
    const nextOrder =
      weeks.reduce((max, w) => Math.max(max, w.sort_order), 0) + 1;
    const created = await addWeekSheet(name, nextOrder);
    setWeeks((prev) => [...prev, created]);
    setSelectedWeekId(created.id);
    showToast(`Created ${created.name}`);
  };

  const handleRenameWeek = async (id: string, name: string) => {
    const updated = await renameWeekSheet(id, name);
    setWeeks((prev) => prev.map((w) => (w.id === id ? updated : w)));
    showToast(`Renamed to ${updated.name}`);
  };

  const handleDeleteWeek = async (id: string) => {
    await deleteWeekSheet(id);
    const remaining = weeks.filter((w) => w.id !== id);
    setWeeks(remaining);
    setExpenses((prev) => prev.filter((e) => e.week_id !== id));
    setSelectedWeekId(remaining[remaining.length - 1]?.id || null);
    showToast('Week deleted');
  };

  // Expense handlers
  const handleAddExpense = async (
    input: Omit<WeeklyExpense, 'id' | 'created_at' | 'updated_at'>
  ) => {
    const created = await addWeeklyExpense(input);
    setExpenses((prev) => [...prev, created]);
    showToast(`Added "${created.name}"`);
  };

  const handleUpdateExpense = async (
    id: string,
    patch: Partial<Omit<WeeklyExpense, 'id'>>
  ) => {
    const updated = await updateWeeklyExpense(id, patch);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
    showToast('Expense updated');
  };

  const handleDeleteExpense = async (id: string) => {
    await deleteWeeklyExpense(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Expense deleted');
  };

  if (unlocked === null) {
    return (
      <div className="pin-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (!unlocked) {
    return <PinLockScreen expectedPin={EXPECTED_PIN} onUnlock={handleUnlock} />;
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <Leaf size={16} strokeWidth={2.2} />
            </span>
            <span className="brand-title">Condo Tracker</span>
          </div>

          <nav className="desktop-segmented" aria-label="Main navigation">
            <button
              type="button"
              className={tab === 'to-pay' ? 'active' : ''}
              onClick={() => setTab('to-pay')}
            >
              To Pay
            </button>
            <button
              type="button"
              className={tab === 'weekly' ? 'active' : ''}
              onClick={() => setTab('weekly')}
            >
              Weekly
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => loadData(true)}
              aria-label="Refresh data"
              title="Refresh"
            >
              <RefreshCw
                size={17}
                style={{
                  animation: refreshing ? 'spin 0.7s linear infinite' : 'none',
                }}
              />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLock}
              aria-label="Lock app"
              title="Lock"
            >
              <Lock size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {source === 'local' && !noticeDismissed && (
          <div className="notice-banner" role="status">
            <span>
              <strong>Local preview mode:</strong> add your Supabase URL &amp;
              publishable key in <code>.env.local</code> to sync live.
            </span>
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setNoticeDismissed(true)}
            >
              Hide
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-wrap">
            <div className="spinner" />
            <span>Loading tracker…</span>
          </div>
        ) : tab === 'to-pay' ? (
          <ToPayView
            items={toPayItems}
            onAdd={handleAddToPay}
            onUpdate={handleUpdateToPay}
            onDelete={handleDeleteToPay}
          />
        ) : (
          <WeeklyView
            weeks={weeks}
            expenses={expenses}
            selectedWeekId={selectedWeekId}
            onSelectWeek={setSelectedWeekId}
            onAddWeek={handleAddWeek}
            onRenameWeek={handleRenameWeek}
            onDeleteWeek={handleDeleteWeek}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
            onNotify={showToast}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Bottom navigation">
        <div className="bottom-nav-inner">
          <button
            type="button"
            className={`nav-tab ${tab === 'to-pay' ? 'active' : ''}`}
            onClick={() => setTab('to-pay')}
          >
            <CheckCircle2 size={22} strokeWidth={tab === 'to-pay' ? 2.2 : 1.8} />
            <span>To Pay</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${tab === 'weekly' ? 'active' : ''}`}
            onClick={() => setTab('weekly')}
          >
            <CalendarRange size={22} strokeWidth={tab === 'weekly' ? 2.2 : 1.8} />
            <span>Weekly</span>
          </button>
        </div>
      </nav>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
