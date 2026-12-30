'use client';

import { useMemo, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import {
  formatDisplayDate,
  formatPHP,
  getTodayISO,
  type ToPayItem,
} from '@/lib/types';

interface ToPayViewProps {
  items: ToPayItem[];
  onAdd: (
    item: Omit<ToPayItem, 'id' | 'created_at' | 'updated_at'>
  ) => Promise<void>;
  onUpdate: (
    id: string,
    patch: Partial<Omit<ToPayItem, 'id'>>
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ToPayView({
  items,
  onAdd,
  onUpdate,
  onDelete,
}: ToPayViewProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<ToPayItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [datePaid, setDatePaid] = useState('');

  const { pendingItems, paidItems, pendingTotal } = useMemo(() => {
    const pending: ToPayItem[] = [];
    const paid: ToPayItem[] = [];
    let sum = 0;

    for (const item of items) {
      if (item.is_paid) {
        paid.push(item);
      } else {
        pending.push(item);
        if (item.amount !== null && !Number.isNaN(item.amount)) {
          sum += Number(item.amount);
        }
      }
    }
    return { pendingItems: pending, paidItems: paid, pendingTotal: sum };
  }, [items]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setAmount('');
    setDueDate('');
    setIsPaid(false);
    setDatePaid('');
    setSheetOpen(true);
  };

  const openEdit = (item: ToPayItem) => {
    setEditing(item);
    setName(item.name);
    setAmount(item.amount !== null ? String(item.amount) : '');
    setDueDate(item.due_date || '');
    setIsPaid(item.is_paid);
    setDatePaid(item.date_paid || '');
    setSheetOpen(true);
  };

  const handleTogglePaid = async (item: ToPayItem) => {
    const nextPaid = !item.is_paid;
    await onUpdate(item.id, {
      is_paid: nextPaid,
      date_paid: nextPaid ? item.date_paid || getTodayISO() : null,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const parsedAmount =
      amount.trim() === '' ? null : Number(amount.replace(/,/g, ''));
    if (parsedAmount !== null && Number.isNaN(parsedAmount)) return;

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        amount: parsedAmount,
        due_date: dueDate || null,
        is_paid: isPaid,
        date_paid: isPaid ? datePaid || getTodayISO() : null,
      };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onAdd(payload);
      }
      setSheetOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFromSheet = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await onDelete(editing.id);
      setSheetOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const renderRow = (item: ToPayItem) => (
    <div
      key={item.id}
      className={`ios-row ${item.is_paid ? 'paid-row' : ''}`}
    >
      <button
        type="button"
        className={`check-circle ${item.is_paid ? 'checked' : ''}`}
        onClick={() => handleTogglePaid(item)}
        aria-label={
          item.is_paid
            ? `Mark ${item.name} as unpaid`
            : `Mark ${item.name} as paid`
        }
      >
        {item.is_paid && <Check size={14} strokeWidth={3} />}
      </button>

      <div
        className="row-main clickable"
        onClick={() => openEdit(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') openEdit(item);
        }}
      >
        <div className="row-title">{item.name}</div>
        <div className="row-meta">
          {item.due_date && (
            <span>Due {formatDisplayDate(item.due_date)}</span>
          )}
          {item.is_paid && item.date_paid && (
            <span className="meta-badge matcha">
              Paid {formatDisplayDate(item.date_paid)}
            </span>
          )}
          {!item.due_date && !item.is_paid && <span>No due date</span>}
        </div>
      </div>

      <div className="row-right">
        {item.amount !== null && (
          <span className="row-amount tabular">{formatPHP(item.amount)}</span>
        )}
        <button
          type="button"
          className="row-delete-btn"
          onClick={() => onDelete(item.id)}
          aria-label={`Delete ${item.name}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <section className="view-layout" aria-label="To Pay bills">
      <div className="section-header">
        <div>
          <h1 className="page-title">To Pay</h1>
          <p className="page-subtitle">
            {pendingItems.length} pending · {paidItems.length} paid
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={openAdd}>
          <Plus size={17} strokeWidth={2.4} />
          Add Bill
        </button>
      </div>

      {pendingTotal > 0 && (
        <div className="summary-card">
          <div className="summary-label">Pending Amount</div>
          <div className="summary-total tabular">{formatPHP(pendingTotal)}</div>
          <div className="summary-meta">
            Sum of pending bills with an entered amount
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <strong>No bills yet</strong>
          <p>Tap &ldquo;Add Bill&rdquo; to track rent, water, electricity, or dues.</p>
        </div>
      ) : (
        <div className="ios-list scroll-box">
          {pendingItems.length > 0 && (
            <>
              <div className="list-sticky-header">
                Upcoming ({pendingItems.length})
              </div>
              {pendingItems.map(renderRow)}
            </>
          )}

          {paidItems.length > 0 && (
            <>
              <div className="list-sticky-header">Paid ({paidItems.length})</div>
              {paidItems.map(renderRow)}
            </>
          )}
        </div>
      )}

      {sheetOpen && (
        <div
          className="sheet-backdrop"
          onClick={() => !saving && setSheetOpen(false)}
        >
          <div
            className="sheet-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="topay-sheet-title"
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <h2 id="topay-sheet-title" className="sheet-title">
                {editing ? 'Edit Bill' : 'New Bill'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSheetOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form className="form-stack" onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="bill-name">
                  Bill Name
                </label>
                <input
                  id="bill-name"
                  type="text"
                  className="ios-input"
                  placeholder="e.g. RENT, Water, Meralco"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="bill-amount">
                  Amount in ₱ (Optional)
                </label>
                <input
                  id="bill-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  className="ios-input tabular"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="bill-due">
                  Due Date
                </label>
                <input
                  id="bill-due"
                  type="date"
                  className="ios-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="toggle-row">
                <span>Marked as Paid</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPaid}
                  className={`ios-switch ${isPaid ? 'on' : ''}`}
                  onClick={() => {
                    const next = !isPaid;
                    setIsPaid(next);
                    if (next && !datePaid) setDatePaid(getTodayISO());
                  }}
                >
                  <span className="ios-switch-thumb" />
                </button>
              </div>

              {isPaid && (
                <div className="field-group">
                  <label className="field-label" htmlFor="bill-paid-date">
                    Date Paid
                  </label>
                  <input
                    id="bill-paid-date"
                    type="date"
                    className="ios-input"
                    value={datePaid}
                    onChange={(e) => setDatePaid(e.target.value)}
                  />
                </div>
              )}

              <div className="sheet-actions">
                {editing && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={handleDeleteFromSheet}
                    disabled={saving}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving || !name.trim()}
                >
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
