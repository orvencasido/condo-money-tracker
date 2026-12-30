'use client';

import { useState } from 'react';
import { Bell, Send, X } from 'lucide-react';
import {
  isIosDevice,
  isPushSupported,
  isStandalonePwa,
  sendTestPushReminder,
  subscribeToPushReminders,
  unsubscribeFromPushReminders,
} from '@/lib/push';

interface RemindersSheetProps {
  open: boolean;
  subscribed: boolean;
  onClose: () => void;
  onSubscriptionChange: (subscribed: boolean) => void;
  onNotify: (message: string) => void;
}

export function RemindersSheet({
  open,
  subscribed,
  onClose,
  onSubscriptionChange,
  onNotify,
}: RemindersSheetProps) {
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const needsHomeScreenInstall = isIosDevice() && !isStandalonePwa();
  const supported = isPushSupported();

  const handleToggle = async () => {
    setError('');
    setBusy(true);
    try {
      if (subscribed) {
        await unsubscribeFromPushReminders();
        onSubscriptionChange(false);
        onNotify('6-hour reminders turned off');
      } else {
        await subscribeToPushReminders();
        onSubscriptionChange(true);
        onNotify('6-hour reminders enabled');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update reminders.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setError('');
    setTesting(true);
    try {
      await sendTestPushReminder();
      onNotify('Test notification sent');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send test notification.'
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className="sheet-backdrop"
      onClick={() => !busy && !testing && onClose()}
    >
      <div
        className="sheet-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reminders-sheet-title"
      >
        <div className="sheet-handle" />
        <div className="sheet-header">
          <h2 id="reminders-sheet-title" className="sheet-title">
            Expense Reminders
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="form-stack">
          <p className="reminder-desc">
            Get a gentle push notification every <strong>6 hours</strong> to log
            your daily condo expenses.
          </p>

          {needsHomeScreenInstall && (
            <div className="reminder-hint">
              On iPhone or iPad, tap <strong>Share → Add to Home Screen</strong>{' '}
              and open the app from your Home Screen first to enable iOS push
              notifications.
            </div>
          )}

          {!needsHomeScreenInstall && !supported && (
            <div className="reminder-hint">
              Push notifications are not supported in this browser.
            </div>
          )}

          <div className="toggle-row">
            <span className="reminder-toggle-label">
              <Bell size={16} />
              Every 6 hours
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={subscribed}
              className={`ios-switch ${subscribed ? 'on' : ''}`}
              onClick={handleToggle}
              disabled={busy || (!supported && !subscribed)}
            >
              <span className="ios-switch-thumb" />
            </button>
          </div>

          {error && (
            <div className="reminder-error" role="alert">
              {error}
            </div>
          )}

          {subscribed && (
            <button
              type="button"
              className="secondary-btn reminder-test-btn"
              onClick={handleTest}
              disabled={testing || busy}
            >
              <Send size={15} />
              {testing ? 'Sending test…' : 'Send Test Notification'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
