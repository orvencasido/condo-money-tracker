'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarRange,
  CheckCircle2,
  CloudUpload,
  Lock,
  WifiOff,
} from 'lucide-react';
import { getCurrentPushSubscription } from '@/lib/push';
import {
  addToPayItem,
  addWeekSheet,
  addWeeklyExpense,
  deleteToPayItem,
  deleteWeekSheet,
  deleteWeeklyExpense,
  fetchAllData,
  getPendingSyncCount,
  renameWeekSheet,
  syncPendingQueue,
  updateToPayItem,
  updateWeeklyExpense,
} from '@/lib/store';
import type { ToPayItem, WeekSheet, WeeklyExpense } from '@/lib/types';
import { PinLockScreen } from './PinLockScreen';
import { RemindersSheet } from './RemindersSheet';
import {
  AppBootSkeleton,
  ToPaySkeleton,
  WeeklySkeleton,
} from './SkeletonViews';
import { ToPayView } from './ToPayView';
import { WeeklyView } from './WeeklyView';

const PIN_SESSION_KEY = 'condo_tracker_unlocked_v1';
const EXPECTED_PIN = (process.env.NEXT_PUBLIC_APP_PIN || '1234').trim();

type ActiveTab = 'to-pay' | 'weekly';

export function MoneyTrackerApp() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [tab, setTab] = useState<ActiveTab>('to-pay');
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'supabase' | 'local'>('local');

  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);

  const [toPayItems, setToPayItems] = useState<ToPayItem[]>([]);
  const [weeks, setWeeks] = useState<WeekSheet[]>([]);
  const [expenses, setExpenses] = useState<WeeklyExpense[]>([]);
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PIN_SESSION_KEY);
      setUnlocked(saved === 'true');
    } catch {
      setUnlocked(false);
    }
    if (typeof navigator !== 'undefined') {
      setIsOnline(navigator.onLine !== false);
    }
    setPendingCount(getPendingSyncCount());
    getCurrentPushSubscription()
      .then((sub) => setPushSubscribed(Boolean(sub)))
      .catch(() => {});
  }, []);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const snap = await fetchAllData();
        setToPayItems(snap.toPayItems);
        setWeeks(snap.weeks);
        setExpenses(snap.expenses);
        setSource(snap.source);
        setPendingCount(snap.pendingCount);
        setSelectedWeekId((curr) => {
          if (curr && snap.weeks.some((w) => w.id === curr)) return curr;
          return snap.weeks[0]?.id || null;
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load data';
        showToast(msg);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [showToast]
  );

  const runAutoSync = useCallback(async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const queuedBefore = getPendingSyncCount();
    if (queuedBefore > 0) setIsSyncing(true);
    try {
      const result = await syncPendingQueue();
      setPendingCount(result.remainingCount);
      if (result.syncedCount > 0) {
        showToast(
          `Synced ${result.syncedCount} offline ${
            result.syncedCount === 1 ? 'change' : 'changes'
          }`
        );
      }
      await loadData(true);
    } finally {
      setIsSyncing(false);
    }
  }, [loadData, showToast]);

  useEffect(() => {
    if (unlocked) {
      loadData(false);
    }
  }, [unlocked, loadData]);

  useEffect(() => {
    if (!unlocked) return;

    const handleOnline = () => {
      setIsOnline(true);
      runAutoSync();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        navigator.onLine !== false
      ) {
        setIsOnline(true);
        runAutoSync();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [unlocked, runAutoSync]);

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
    const { item, queued } = await addToPayItem(input);
    setToPayItems((prev) => [...prev, item]);
    setPendingCount(getPendingSyncCount());
    showToast(
      queued ? `Saved "${item.name}" offline` : `Added "${item.name}"`
    );
  };

  const handleUpdateToPay = async (
    id: string,
    patch: Partial<Omit<ToPayItem, 'id'>>
  ) => {
    const { item, queued } = await updateToPayItem(id, patch);
    setToPayItems((prev) => prev.map((i) => (i.id === id ? item : i)));
    setPendingCount(getPendingSyncCount());
    if (queued) showToast('Saved offline — will sync when online');
  };

  const handleDeleteToPay = async (id: string) => {
    const { queued } = await deleteToPayItem(id);
    setToPayItems((prev) => prev.filter((i) => i.id !== id));
    setPendingCount(getPendingSyncCount());
    showToast(queued ? 'Deleted offline — will sync' : 'Bill deleted');
  };

  // Week handlers
  const handleAddWeek = async (name: string) => {
    const nextOrder =
      weeks.reduce((max, w) => Math.max(max, w.sort_order), 0) + 1;
    const { week, queued } = await addWeekSheet(name, nextOrder);
    setWeeks((prev) => [week, ...prev]);
    setSelectedWeekId(week.id);
    setPendingCount(getPendingSyncCount());
    showToast(
      queued ? `Created ${week.name} offline` : `Created ${week.name}`
    );
  };

  const handleRenameWeek = async (id: string, name: string) => {
    const { week, queued } = await renameWeekSheet(id, name);
    setWeeks((prev) => prev.map((w) => (w.id === id ? week : w)));
    setPendingCount(getPendingSyncCount());
    showToast(
      queued
        ? `Renamed to ${week.name} offline`
        : `Renamed to ${week.name}`
    );
  };

  const handleDeleteWeek = async (id: string) => {
    const { queued } = await deleteWeekSheet(id);
    const remaining = weeks.filter((w) => w.id !== id);
    setWeeks(remaining);
    setExpenses((prev) => prev.filter((e) => e.week_id !== id));
    setSelectedWeekId(remaining[0]?.id || null);
    setPendingCount(getPendingSyncCount());
    showToast(queued ? 'Week deleted offline — will sync' : 'Week deleted');
  };

  // Expense handlers
  const handleAddExpense = async (
    input: Omit<WeeklyExpense, 'id' | 'created_at' | 'updated_at'>
  ) => {
    const { expense, queued } = await addWeeklyExpense(input);
    setExpenses((prev) => [...prev, expense]);
    setPendingCount(getPendingSyncCount());
    showToast(
      queued ? `Saved "${expense.name}" offline` : `Added "${expense.name}"`
    );
  };

  const handleUpdateExpense = async (
    id: string,
    patch: Partial<Omit<WeeklyExpense, 'id'>>
  ) => {
    const { expense, queued } = await updateWeeklyExpense(id, patch);
    setExpenses((prev) => prev.map((e) => (e.id === id ? expense : e)));
    setPendingCount(getPendingSyncCount());
    showToast(queued ? 'Updated offline — will sync' : 'Expense updated');
  };

  const handleDeleteExpense = async (id: string) => {
    const { queued } = await deleteWeeklyExpense(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setPendingCount(getPendingSyncCount());
    showToast(queued ? 'Deleted offline — will sync' : 'Expense deleted');
  };

  if (unlocked === null) {
    return <AppBootSkeleton />;
  }

  if (!unlocked) {
    return <PinLockScreen expectedPin={EXPECTED_PIN} onUnlock={handleUnlock} />;
  }

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <span className="header-spacer" aria-hidden="true" />
          <div className="brand">
            <span className="brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icon-192.png"
                alt="AdriOrbs icon"
                className="app-icon-img"
              />
            </span>
            <span className="brand-title">AdriOrbs - Condo Expenses</span>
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
              className={`icon-btn ${pushSubscribed ? 'icon-btn-active' : ''}`}
              onClick={() => setRemindersOpen(true)}
              aria-label="Expense reminders"
              title="Expense reminders (every 6 hours)"
            >
              {pushSubscribed ? <BellRing size={17} /> : <Bell size={17} />}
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
        {source === 'supabase' && (!isOnline || pendingCount > 0 || isSyncing) && (
          <div className="sync-banner" role="status" aria-live="polite">
            <span className="sync-banner-text">
              {!isOnline ? (
                <>
                  <WifiOff size={14} />
                  <span>
                    Offline mode
                    {pendingCount > 0
                      ? ` · ${pendingCount} ${
                          pendingCount === 1 ? 'change' : 'changes'
                        } waiting to sync`
                      : ' · Changes will sync when online'}
                  </span>
                </>
              ) : isSyncing ? (
                <>
                  <CloudUpload size={14} />
                  <span>Syncing offline changes…</span>
                </>
              ) : (
                <>
                  <CloudUpload size={14} />
                  <span>
                    {pendingCount}{' '}
                    {pendingCount === 1 ? 'change' : 'changes'} waiting to sync
                  </span>
                </>
              )}
            </span>
            {isOnline && !isSyncing && pendingCount > 0 && (
              <button
                type="button"
                className="notice-dismiss"
                onClick={runAutoSync}
              >
                Sync now
              </button>
            )}
          </div>
        )}

        {loading ? (
          tab === 'to-pay' ? (
            <ToPaySkeleton />
          ) : (
            <WeeklySkeleton />
          )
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

      <RemindersSheet
        open={remindersOpen}
        subscribed={pushSubscribed}
        onClose={() => setRemindersOpen(false)}
        onSubscriptionChange={setPushSubscribed}
        onNotify={showToast}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
