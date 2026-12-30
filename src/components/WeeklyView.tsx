'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { exportWeekToExcel } from '@/lib/exportExcel';
import {
  formatDisplayDate,
  formatPHP,
  getTodayISO,
  PAID_BY_PRESETS,
  PAYMENT_MODE_PRESETS,
  type WeekSheet,
  type WeeklyExpense,
} from '@/lib/types';

interface WeeklyViewProps {
  weeks: WeekSheet[];
  expenses: WeeklyExpense[];
  selectedWeekId: string | null;
  onSelectWeek: (id: string) => void;
  onAddWeek: (name: string) => Promise<void>;
  onRenameWeek: (id: string, name: string) => Promise<void>;
  onDeleteWeek: (id: string) => Promise<void>;
  onAddExpense: (
    expense: Omit<WeeklyExpense, 'id' | 'created_at' | 'updated_at'>
  ) => Promise<void>;
  onUpdateExpense: (
    id: string,
    patch: Partial<Omit<WeeklyExpense, 'id'>>
  ) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  onNotify: (message: string) => void;
}

type PayerFilter = 'All' | 'Adrianne' | 'Orven' | 'Shared' | 'Others';

export function WeeklyView({
  weeks,
  expenses,
  selectedWeekId,
  onSelectWeek,
  onAddWeek,
  onRenameWeek,
  onDeleteWeek,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onNotify,
}: WeeklyViewProps) {
  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === selectedWeekId) || weeks[weeks.length - 1] || null,
    [weeks, selectedWeekId]
  );

  const [payerFilter, setPayerFilter] = useState<PayerFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Expense sheet state
  const [expSheetOpen, setExpSheetOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<WeeklyExpense | null>(null);
  const [savingExp, setSavingExp] = useState(false);
  const [expName, setExpName] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [paidByChoice, setPaidByChoice] = useState<string>('Adrianne');
  const [paidByCustom, setPaidByCustom] = useState('');
  const [modeChoice, setModeChoice] = useState<string>('GCash');
  const [modeCustom, setModeCustom] = useState('');
  const [expDate, setExpDate] = useState(getTodayISO());
  const [expDateLabel, setExpDateLabel] = useState<string | null>(null);

  // Week modal state
  const [weekSheetMode, setWeekSheetMode] = useState<'add' | 'edit' | null>(null);
  const [weekNameInput, setWeekNameInput] = useState('');
  const [savingWeek, setSavingWeek] = useState(false);

  const weekExpenses = useMemo(() => {
    if (!activeWeek) return [];
    return expenses.filter((e) => e.week_id === activeWeek.id);
  }, [expenses, activeWeek]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return weekExpenses.filter((e) => {
      if (payerFilter !== 'All') {
        const p = (e.paid_by || '').trim();
        if (payerFilter === 'Adrianne' && p !== 'Adrianne') return false;
        if (payerFilter === 'Orven' && p !== 'Orven') return false;
        if (payerFilter === 'Shared' && p !== 'Adrianne & Orven') return false;
        if (
          payerFilter === 'Others' &&
          (p === 'Adrianne' || p === 'Orven' || p === 'Adrianne & Orven')
        ) {
          return false;
        }
      }
      if (!q) return true;
      const haystack = [
        e.name,
        e.paid_by || '',
        e.mode_of_payment || '',
        formatDisplayDate(e.expense_date, e.date_label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [weekExpenses, payerFilter, searchQuery]);

  const summary = useMemo(() => {
    let total = 0;
    let adrianne = 0;
    let orven = 0;
    let shared = 0;
    let others = 0;

    for (const e of weekExpenses) {
      const amt = Number(e.amount || 0);
      total += amt;
      const p = (e.paid_by || '').trim();
      if (p === 'Adrianne') adrianne += amt;
      else if (p === 'Orven') orven += amt;
      else if (p === 'Adrianne & Orven') shared += amt;
      else others += amt;
    }

    return { total, adrianne, orven, shared, others };
  }, [weekExpenses]);

  const openAddExpense = () => {
    if (!activeWeek) return;
    setEditingExp(null);
    setExpName('');
    setExpAmount('');
    setPaidByChoice('Adrianne');
    setPaidByCustom('');
    setModeChoice('GCash');
    setModeCustom('');
    setExpDate(getTodayISO());
    setExpDateLabel(null);
    setExpSheetOpen(true);
  };

  const openEditExpense = (item: WeeklyExpense) => {
    setEditingExp(item);
    setExpName(item.name);
    setExpAmount(String(item.amount));

    const p = (item.paid_by || '').trim();
    if (
      p === 'Adrianne' ||
      p === 'Orven' ||
      p === 'Adrianne & Orven'
    ) {
      setPaidByChoice(p);
      setPaidByCustom('');
    } else if (p) {
      setPaidByChoice('Others');
      setPaidByCustom(p);
    } else {
      setPaidByChoice('Others');
      setPaidByCustom('');
    }

    const m = (item.mode_of_payment || '').trim();
    const isPresetMode = (PAYMENT_MODE_PRESETS as readonly string[]).includes(m);
    if (isPresetMode && m !== 'Other') {
      setModeChoice(m);
      setModeCustom('');
    } else if (m) {
      setModeChoice('Other');
      setModeCustom(m);
    } else {
      setModeChoice('GCash');
      setModeCustom('');
    }

    setExpDate(item.expense_date || '');
    setExpDateLabel(item.date_label || null);
    setExpSheetOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWeek) return;
    const trimmedName = expName.trim();
    const parsedAmount = Number(expAmount.replace(/,/g, ''));
    if (!trimmedName || Number.isNaN(parsedAmount)) return;

    const finalPaidBy =
      paidByChoice === 'Others'
        ? paidByCustom.trim() || 'Others'
        : paidByChoice;

    const finalMode =
      modeChoice === 'Other'
        ? modeCustom.trim() || 'Other'
        : modeChoice;

    setSavingExp(true);
    try {
      const payload = {
        week_id: activeWeek.id,
        name: trimmedName,
        amount: Number(parsedAmount.toFixed(2)),
        paid_by: finalPaidBy,
        mode_of_payment: finalMode,
        expense_date: expDate || null,
        date_label: expDate ? null : expDateLabel,
      };
      if (editingExp) {
        await onUpdateExpense(editingExp.id, payload);
      } else {
        await onAddExpense(payload);
      }
      setExpSheetOpen(false);
    } finally {
      setSavingExp(false);
    }
  };

  const handleDeleteExpFromSheet = async () => {
    if (!editingExp) return;
    setSavingExp(true);
    try {
      await onDeleteExpense(editingExp.id);
      setExpSheetOpen(false);
    } finally {
      setSavingExp(false);
    }
  };

  const openAddWeekSheet = () => {
    setWeekNameInput(`Week ${weeks.length + 1}`);
    setWeekSheetMode('add');
  };

  const openRenameWeekSheet = () => {
    if (!activeWeek) return;
    setWeekNameInput(activeWeek.name);
    setWeekSheetMode('edit');
  };

  const handleSaveWeek = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = weekNameInput.trim();
    if (!trimmed) return;
    setSavingWeek(true);
    try {
      if (weekSheetMode === 'add') {
        await onAddWeek(trimmed);
      } else if (weekSheetMode === 'edit' && activeWeek) {
        await onRenameWeek(activeWeek.id, trimmed);
      }
      setWeekSheetMode(null);
    } finally {
      setSavingWeek(false);
    }
  };

  const handleDeleteActiveWeek = async () => {
    if (!activeWeek) return;
    setSavingWeek(true);
    try {
      await onDeleteWeek(activeWeek.id);
      setWeekSheetMode(null);
    } finally {
      setSavingWeek(false);
    }
  };

  const handleExport = () => {
    if (!activeWeek) return;
    exportWeekToExcel(activeWeek, weekExpenses);
    onNotify(`Exported ${activeWeek.name} (.xlsx)`);
  };

  const pillStripRef = useRef<HTMLDivElement | null>(null);
  const activePillRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activePillRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  }, [activeWeek?.id]);

  const handleStripWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = pillStripRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };

  return (
    <section className="view-layout" aria-label="Weekly expense sheets">
      <div className="section-header">
        <div>
          <h1 className="page-title">Weekly</h1>
          <p className="page-subtitle">
            {activeWeek ? `${activeWeek.name} · ${weekExpenses.length} items` : 'No weeks yet'}
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={openAddExpense}
          disabled={!activeWeek}
        >
          <Plus size={17} strokeWidth={2.4} />
          Add Cost
        </button>
      </div>

      {/* Week selector bar (scrollable weeks + always-visible New Week button) */}
      <div className="week-bar">
        <div
          ref={pillStripRef}
          className="pill-strip"
          role="tablist"
          aria-label="Weeks"
          onWheel={handleStripWheel}
        >
          {weeks.map((week) => {
            const isActive = activeWeek?.id === week.id;
            return (
              <button
                key={week.id}
                ref={isActive ? activePillRef : null}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`week-pill ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectWeek(week.id);
                  setPayerFilter('All');
                }}
              >
                {week.name}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="week-pill-add"
          onClick={openAddWeekSheet}
        >
          <Plus size={15} strokeWidth={2.4} />
          New Week
        </button>
      </div>

      {activeWeek ? (
        <>
          {/* Weekly Total Card */}
          <div className="summary-card">
            <div className="summary-top">
              <div>
                <div className="summary-label">{activeWeek.name} Total</div>
                <div className="summary-total tabular">
                  {formatPHP(summary.total)}
                </div>
              </div>
              <div className="toolbar-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={openRenameWeekSheet}
                  aria-label={`Edit ${activeWeek.name}`}
                  title="Edit week"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleExport}
                >
                  <Download size={15} />
                  Export
                </button>
              </div>
            </div>

            <div className="split-row">
              <span className="split-chip tabular">
                Adrianne <strong>{formatPHP(summary.adrianne)}</strong>
              </span>
              <span className="split-chip tabular">
                Orven <strong>{formatPHP(summary.orven)}</strong>
              </span>
              {summary.shared > 0 && (
                <span className="split-chip tabular">
                  Shared <strong>{formatPHP(summary.shared)}</strong>
                </span>
              )}
              {summary.others > 0 && (
                <span className="split-chip tabular">
                  Others <strong>{formatPHP(summary.others)}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Filter Pills & Search */}
          <div className="week-toolbar">
            <div className="filter-pills" role="group" aria-label="Filter by payer">
              {(['All', 'Adrianne', 'Orven', 'Shared', 'Others'] as PayerFilter[]).map(
                (filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={`filter-pill ${payerFilter === filter ? 'active' : ''}`}
                    onClick={() => setPayerFilter(filter)}
                  >
                    {filter}
                  </button>
                )
              )}
            </div>

            <div className="week-search">
              <span className="week-search-icon" aria-hidden="true">
                <Search size={14} />
              </span>
              <input
                type="text"
                className="week-search-input"
                placeholder="Search costs…"
                aria-label="Search weekly costs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="week-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Expenses List */}
          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <strong>No expenses here yet</strong>
              <p>
                {searchQuery.trim()
                  ? `No results for "${searchQuery.trim()}" in ${activeWeek.name}.`
                  : payerFilter === 'All'
                    ? `Tap "Add Cost" to log an expense for ${activeWeek.name}.`
                    : `No expenses matching "${payerFilter}" in ${activeWeek.name}.`}
              </p>
            </div>
          ) : (
            <div className="ios-list scroll-box">
              {filteredExpenses.map((item) => (
                <div
                  key={item.id}
                  className="ios-row clickable"
                  onClick={() => openEditExpense(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') openEditExpense(item);
                  }}
                >
                  <div className="row-main">
                    <div className="row-title">{item.name}</div>
                    <div className="row-meta">
                      {item.paid_by && (
                        <span className="meta-badge matcha">{item.paid_by}</span>
                      )}
                      {item.mode_of_payment && (
                        <span className="meta-badge">{item.mode_of_payment}</span>
                      )}
                      <span>
                        {formatDisplayDate(item.expense_date, item.date_label)}
                      </span>
                    </div>
                  </div>
                  <div className="row-right">
                    <span className="row-amount tabular">
                      {formatPHP(item.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <strong>No weekly sheets yet</strong>
          <p>Tap &ldquo;New Week&rdquo; to create Week 1.</p>
        </div>
      )}

      {/* Add / Edit Expense Sheet */}
      {expSheetOpen && (
        <div
          className="sheet-backdrop"
          onClick={() => !savingExp && setExpSheetOpen(false)}
        >
          <div
            className="sheet-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exp-sheet-title"
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <h2 id="exp-sheet-title" className="sheet-title">
                {editingExp ? 'Edit Expense' : `Add to ${activeWeek?.name}`}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setExpSheetOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form className="form-stack" onSubmit={handleSaveExpense}>
              <div className="field-group">
                <label className="field-label" htmlFor="exp-name">
                  Name of Cost
                </label>
                <input
                  id="exp-name"
                  type="text"
                  className="ios-input"
                  placeholder="e.g. Grocery, Water, Laundry"
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="exp-amount">
                  Amount (₱)
                </label>
                <input
                  id="exp-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  className="ios-input tabular"
                  placeholder="0.00"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <span className="field-label">Paid By</span>
                <div className="choice-grid">
                  {PAID_BY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`choice-chip ${paidByChoice === preset ? 'active' : ''}`}
                      onClick={() => setPaidByChoice(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                {paidByChoice === 'Others' && (
                  <input
                    type="text"
                    className="ios-input"
                    placeholder="Who paid? (optional)"
                    value={paidByCustom}
                    onChange={(e) => setPaidByCustom(e.target.value)}
                  />
                )}
              </div>

              <div className="field-group">
                <span className="field-label">Mode of Payment</span>
                <div className="choice-grid">
                  {PAYMENT_MODE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`choice-chip ${modeChoice === preset ? 'active' : ''}`}
                      onClick={() => setModeChoice(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                {modeChoice === 'Other' && (
                  <input
                    type="text"
                    className="ios-input"
                    placeholder="Enter payment method"
                    value={modeCustom}
                    onChange={(e) => setModeCustom(e.target.value)}
                  />
                )}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="exp-date">
                  Date
                </label>
                <input
                  id="exp-date"
                  type="date"
                  className="ios-input"
                  value={expDate}
                  onChange={(e) => {
                    setExpDate(e.target.value);
                    if (e.target.value) setExpDateLabel(null);
                  }}
                />
              </div>

              <div className="sheet-actions">
                {editingExp && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={handleDeleteExpFromSheet}
                    disabled={savingExp}
                    aria-label="Delete expense"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={savingExp || !expName.trim() || expAmount === ''}
                >
                  {savingExp
                    ? 'Saving…'
                    : editingExp
                      ? 'Save Changes'
                      : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Rename Week Sheet */}
      {weekSheetMode && (
        <div
          className="sheet-backdrop"
          onClick={() => !savingWeek && setWeekSheetMode(null)}
        >
          <div
            className="sheet-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="week-sheet-title"
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <h2 id="week-sheet-title" className="sheet-title">
                {weekSheetMode === 'add' ? 'New Week Sheet' : 'Edit Week'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setWeekSheetMode(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form className="form-stack" onSubmit={handleSaveWeek}>
              <div className="field-group">
                <label className="field-label" htmlFor="week-name">
                  Week Name
                </label>
                <input
                  id="week-name"
                  type="text"
                  className="ios-input"
                  placeholder="e.g. Week 5"
                  value={weekNameInput}
                  onChange={(e) => setWeekNameInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="sheet-actions">
                {weekSheetMode === 'edit' && weeks.length > 1 && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={handleDeleteActiveWeek}
                    disabled={savingWeek}
                    aria-label="Delete week"
                    title="Delete week and its expenses"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
                <button
                  type="submit"
                  className="primary-btn"
                  disabled={savingWeek || !weekNameInput.trim()}
                >
                  {savingWeek
                    ? 'Saving…'
                    : weekSheetMode === 'add'
                      ? 'Create Week'
                      : 'Save Name'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
