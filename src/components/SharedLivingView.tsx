import React, { useState } from 'react';
import {
  Wallet,
  Plus,
  CheckCircle2,
  Calendar,
  Sparkles,
  Wrench,
  ShoppingBag,
  ShieldCheck,
  Receipt,
  Check,
  Landmark,
  ArrowUpRight,
  CheckCheck,
} from 'lucide-react';
import {
  CleaningTask,
  HouseholdReminder,
  SharedExpense,
  SplitAccount,
  UserProfile,
} from '../types/roomie';

interface SharedLivingViewProps {
  currentUser: UserProfile;
  splitAccounts: SplitAccount[];
  activeSplitAccountId: string;
  onSelectSplitAccount: (accountId: string) => void;
  onOpenCreateSplitModal: () => void;
  onTopUpSplitPool: (accountId: string, amount: number) => void;
  onSettleAllPendingForAccount: (accountId: string) => void;
  expenses: SharedExpense[];
  cleaningTasks: CleaningTask[];
  reminders: HouseholdReminder[];
  onAddExpense: (exp: Omit<SharedExpense, 'id'>) => void;
  onToggleSettleExpense: (expId: string) => void;
  onAddCleaningTask: (task: Omit<CleaningTask, 'id'>) => void;
  onToggleCleaningTask: (taskId: string) => void;
  onAddReminder: (rem: Omit<HouseholdReminder, 'id'>) => void;
  onToggleReminder: (remId: string) => void;
}

export const SharedLivingView: React.FC<SharedLivingViewProps> = ({
  currentUser,
  splitAccounts,
  activeSplitAccountId,
  onSelectSplitAccount,
  onOpenCreateSplitModal,
  onTopUpSplitPool,
  onSettleAllPendingForAccount,
  expenses,
  cleaningTasks,
  reminders,
  onAddExpense,
  onToggleSettleExpense,
  onAddCleaningTask,
  onToggleCleaningTask,
  onAddReminder,
  onToggleReminder,
}) => {
  const activeAccount =
    splitAccounts.find((a) => a.id === activeSplitAccountId) || splitAccounts[0] || null;

  // New Expense State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SharedExpense['category']>('Groceries');
  const [totalAmount, setTotalAmount] = useState<number>(1200);
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [customYourPct, setCustomYourPct] = useState<number>(
    activeAccount ? activeAccount.defaultYourSplitPct : 50
  );
  const [dueDate, setDueDate] = useState('2026-11-25');
  const [paidByWho, setPaidByWho] = useState<'me' | 'partner'>('me');

  // New Chore State
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskArea, setNewTaskArea] = useState('Kitchen');
  const [newTaskAssignee, setNewTaskAssignee] = useState(currentUser.fullName);
  const [newTaskFreq, setNewTaskFreq] = useState<CleaningTask['frequency']>('Weekly');

  // New Reminder / Maintenance / Shopping State
  const [remTitle, setRemTitle] = useState('');
  const [remType, setRemType] = useState<HouseholdReminder['type']>('shopping');
  const [remDate, setRemDate] = useState('This Weekend');

  const totalMonthlySpend = expenses.reduce((acc, e) => acc + e.totalAmount, 0);
  const unsettledExpenses = expenses.filter((e) => !e.isSettled);
  const unsettledBalance = unsettledExpenses.reduce((acc, e) => acc + e.roommateShare, 0);

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || totalAmount <= 0) return;
    const pct = splitType === 'equal' ? 50 : customYourPct;
    const yourShare = Math.round((totalAmount * pct) / 100);
    const roommateShare = totalAmount - yourShare;

    const partnerName = activeAccount ? activeAccount.partnerName : 'Rohan Kulkarni';
    const partnerId = activeAccount ? activeAccount.partnerId : 'user-rohan';

    onAddExpense({
      splitAccountId: activeAccount?.id,
      title: title.trim(),
      category,
      totalAmount: Number(totalAmount),
      paidByUserId: paidByWho === 'me' ? currentUser.id : partnerId,
      paidByName: paidByWho === 'me' ? currentUser.fullName : partnerName,
      splitType,
      yourShare,
      roommateShare,
      dueDate,
      isSettled: false,
    });
    setTitle('');
  };

  const handleCreateChore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;
    onAddCleaningTask({
      taskName: newTaskName.trim(),
      area: newTaskArea,
      assignedTo: newTaskAssignee,
      frequency: newTaskFreq,
      nextDue: 'Tomorrow, 8:00 PM',
      completed: false,
    });
    setNewTaskName('');
  };

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    onAddReminder({
      title: remTitle.trim(),
      type: remType,
      date: remDate,
      done: false,
    });
    setRemTitle('');
  };

  return (
    <div className="space-y-6">
      {/* POST-MATCH JOINT SPLIT ACCOUNT HUB CARD */}
      <div className="rounded-3xl border border-lavender-200 bg-white p-6 shadow-card space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-cream-200">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-lavender-100 px-3 py-1 text-xs font-extrabold text-lavender-800">
              <Landmark className="h-3.5 w-3.5 text-lavender-600" />
              <span>Post-Match Joint Roommate Split Account</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-charcoal-900">
              {activeAccount ? activeAccount.accountName : 'Shared Living & Split Account'}
            </h1>
            <p className="text-xs text-charcoal-600 mt-0.5">
              {activeAccount
                ? `${activeAccount.createdAt} • Handle: ${activeAccount.accountHandle} • Auto-split day: ${activeAccount.autoSettleDay}th of month`
                : 'Create a joint Split Account with any matched roommate to automate rent and bill splitting.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {splitAccounts.length > 1 && (
              <select
                aria-label="Switch active Split Account"
                value={activeAccount?.id || ''}
                onChange={(e) => onSelectSplitAccount(e.target.value)}
                className="rounded-2xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-xs font-bold text-charcoal-900"
              >
                {splitAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    Switch: {acc.accountName}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={onOpenCreateSplitModal}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-charcoal-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-lavender-600 transition"
            >
              <Plus className="h-4 w-4" />
              New Split Account with Match
            </button>
          </div>
        </div>

        {/* Active Split Account Passbook & Linked UPI Card */}
        {activeAccount && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Dark Virtual Joint Split Card */}
            <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-lavender-700 p-6 text-white shadow-lg flex flex-col justify-between space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.photos[0]}
                    alt={currentUser.fullName}
                    className="h-11 w-11 rounded-2xl object-cover border-2 border-white"
                  />
                  <img
                    src={activeAccount.partnerAvatar}
                    alt={activeAccount.partnerName}
                    className="h-11 w-11 -ml-4 rounded-2xl object-cover border-2 border-coral-400"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-lavender-200 block">
                      Roomie Joint Split Account
                    </span>
                    <p className="text-sm font-extrabold">
                      {currentUser.fullName.split(' ')[0]} & {activeAccount.partnerName.split(' ')[0]}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-bold text-emerald-300">
                  ● Active Split Ledger
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                  <span className="text-[10px] text-cream-200 block">Joint Kitchen/Maid Pool</span>
                  <span className="text-lg font-extrabold text-white">
                    ₹{activeAccount.sharedPoolBalance.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                  <span className="text-[10px] text-cream-200 block">Monthly Flat Rent</span>
                  <span className="text-lg font-extrabold text-white">
                    ₹{activeAccount.monthlyRentTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                  <span className="text-[10px] text-cream-200 block">Default Split Ratio</span>
                  <span className="text-lg font-extrabold text-lavender-200">
                    {activeAccount.defaultYourSplitPct}/{100 - activeAccount.defaultYourSplitPct}%
                  </span>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                  <span className="text-[10px] text-cream-200 block">Pending Unsettled</span>
                  <span className="text-lg font-extrabold text-coral-200">
                    ₹{unsettledBalance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15 text-xs">
                <div className="text-[11px] text-cream-200">
                  Linked UPI: <strong>{activeAccount.yourUpiId}</strong> ↔{' '}
                  <strong>{activeAccount.partnerUpiId}</strong>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onTopUpSplitPool(activeAccount.id, 2000)}
                    className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25 transition"
                  >
                    + Top Up Pool (₹2,000)
                  </button>
                  <button
                    type="button"
                    disabled={unsettledExpenses.length === 0}
                    onClick={() => onSettleAllPendingForAccount(activeAccount.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 disabled:opacity-40 transition"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    1-Click UPI Settle All ({unsettledExpenses.length})
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Recent Split Account Passbook Settlements */}
            <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-cream-50/70 p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-lavender-700">
                    Joint Split Account Passbook
                  </h3>
                  <span className="text-[11px] font-bold text-charcoal-500">
                    {activeAccount.settlements.length} UPI Settlements
                  </span>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {activeAccount.settlements.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-2xl bg-white border border-cream-200 p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-charcoal-900">{s.description}</p>
                        <p className="text-[11px] text-charcoal-500">
                          {s.fromName} → {s.toName} • {s.date}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-emerald-700 block">
                          ₹{s.amount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-charcoal-400">Settled</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-cream-200 p-3 text-[11px] text-charcoal-600 flex items-center justify-between">
                <span>Total Monthly Household Bills Tracked:</span>
                <span className="font-extrabold text-charcoal-900">
                  ₹{totalMonthlySpend.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ROW 1: EXPENSE SPLITTER & BILL HISTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add Shared Expense (Equal 50/50 or Custom Split) */}
        <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-lavender-600" />
            <h2 className="text-lg font-extrabold text-charcoal-900">
              Add Bill to {activeAccount ? `${activeAccount.partnerName.split(' ')[0]}’s Split Account` : 'Split Ledger'}
            </h2>
          </div>

          <form onSubmit={handleCreateExpense} className="space-y-3.5 text-xs">
            <div>
              <label className="font-bold block mb-1">Expense Description</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., BESCOM Electricity Bill / Swiggy Instamart"
                className="w-full rounded-xl border border-cream-300 px-3.5 py-2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full rounded-xl border border-cream-300 px-3 py-2.5"
                >
                  <option value="Rent">Monthly Rent</option>
                  <option value="Electricity & Wi-Fi">Electricity & Wi-Fi</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Housekeeper">Housekeeper</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  min={10}
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-cream-300 px-3 py-2.5"
                />
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">Who paid this bill upfront?</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaidByWho('me')}
                  className={`rounded-xl py-2 font-bold border ${
                    paidByWho === 'me'
                      ? 'bg-charcoal-900 text-white border-charcoal-900'
                      : 'bg-cream-50 text-charcoal-700 border-cream-300'
                  }`}
                >
                  Paid by You ({currentUser.fullName.split(' ')[0]})
                </button>
                <button
                  type="button"
                  onClick={() => setPaidByWho('partner')}
                  className={`rounded-xl py-2 font-bold border ${
                    paidByWho === 'partner'
                      ? 'bg-charcoal-900 text-white border-charcoal-900'
                      : 'bg-cream-50 text-charcoal-700 border-cream-300'
                  }`}
                >
                  Paid by {activeAccount ? activeAccount.partnerName.split(' ')[0] : 'Roommate'}
                </button>
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">How should this bill be split?</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSplitType('equal')}
                  className={`rounded-xl py-2 font-bold border ${
                    splitType === 'equal'
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-cream-50 text-charcoal-700 border-cream-300'
                  }`}
                >
                  Split Equally (50 / 50)
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('custom')}
                  className={`rounded-xl py-2 font-bold border ${
                    splitType === 'custom'
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-cream-50 text-charcoal-700 border-cream-300'
                  }`}
                >
                  Custom Split Ratio %
                </button>
              </div>
            </div>

            {splitType === 'custom' && (
              <div className="rounded-2xl bg-lavender-50 p-3 space-y-1.5">
                <div className="flex justify-between font-bold text-lavender-900">
                  <span>Your Share: {customYourPct}% (₹{Math.round((totalAmount * customYourPct) / 100)})</span>
                  <span>
                    Roommate: {100 - customYourPct}% (₹
                    {totalAmount - Math.round((totalAmount * customYourPct) / 100)})
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  step={5}
                  value={customYourPct}
                  onChange={(e) => setCustomYourPct(Number(e.target.value))}
                  className="w-full accent-lavender-600"
                />
              </div>
            )}

            <div>
              <label className="font-bold block mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-lavender-600 py-3 text-xs font-bold text-white hover:bg-lavender-700 transition"
            >
              <Plus className="h-4 w-4" />
              Add Bill to Split Account
            </button>
          </form>
        </div>

        {/* Right: Expense Ledger & History */}
        <div className="lg:col-span-7 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-charcoal-900 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-coral-500" />
              Split Account Itemized Bills & Rent Tracker
            </h2>
            <span className="text-xs font-semibold text-charcoal-500">{expenses.length} bills</span>
          </div>

          <div className="space-y-3">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="rounded-2xl border border-cream-200 bg-cream-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-[10px] font-extrabold text-lavender-700">
                      {exp.category}
                    </span>
                    <span className="text-sm font-bold text-charcoal-900">{exp.title}</span>
                  </div>
                  <p className="text-xs text-charcoal-600">
                    Paid by <strong>{exp.paidByName}</strong> • Split:{' '}
                    <strong>{exp.splitType === 'equal' ? '50/50 Equal' : 'Custom Split'}</strong> (Your share: ₹
                    {exp.yourShare.toLocaleString('en-IN')} / Roommate: ₹{exp.roommateShare.toLocaleString('en-IN')})
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-base font-extrabold text-charcoal-900">
                    ₹{exp.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleSettleExpense(exp.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      exp.isSettled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-coral-500 text-white hover:bg-coral-600'
                    }`}
                  >
                    {exp.isSettled ? '✓ Settled' : 'Settle Share'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 2: CLEANING SCHEDULE + SHARED SHOPPING / MAINTENANCE / HOUSE RULES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cleaning Duty Schedule */}
        <div className="lg:col-span-6 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-charcoal-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-lavender-600" />
            Cleaning Duty Schedule
          </h2>

          <div className="space-y-2.5">
            {cleaningTasks.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-cream-200 bg-cream-50/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleCleaningTask(t.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      t.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-charcoal-400 bg-white'
                    }`}
                  >
                    {t.completed && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        t.completed ? 'line-through text-charcoal-400' : 'text-charcoal-900'
                      }`}
                    >
                      {t.taskName}
                    </p>
                    <p className="text-[11px] text-charcoal-600">
                      Assigned to <strong>{t.assignedTo}</strong> • {t.frequency} • {t.nextDue}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white border border-cream-300 px-2.5 py-0.5 text-[10px] font-bold text-charcoal-700">
                  {t.area}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateChore} className="pt-2 border-t border-cream-200 flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="Add chore (e.g., Clean espresso station)..."
              className="flex-1 rounded-xl border border-cream-300 px-3 py-2"
            />
            <select
              value={newTaskAssignee}
              onChange={(e) => setNewTaskAssignee(e.target.value)}
              className="rounded-xl border border-cream-300 px-2.5 py-2 font-semibold"
            >
              <option value={currentUser.fullName}>{currentUser.fullName.split(' ')[0]}</option>
              <option value={activeAccount ? activeAccount.partnerName : 'Rohan Kulkarni'}>
                {activeAccount ? activeAccount.partnerName.split(' ')[0] : 'Rohan'}
              </option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-lavender-600 px-4 py-2 font-bold text-white hover:bg-lavender-700"
            >
              Add Chore
            </button>
          </form>
        </div>

        {/* Shared Shopping List, Maintenance Requests, Calendar & House Rules */}
        <div className="lg:col-span-6 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
          <h2 className="text-lg font-extrabold text-charcoal-900 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-coral-500" />
            Shopping List, Maintenance & Shared Calendar
          </h2>

          <div className="space-y-2.5">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="rounded-2xl border border-cream-200 bg-cream-50/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      rem.done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-charcoal-400 bg-white'
                    }`}
                  >
                    {rem.done && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <div>
                    <p className={`text-xs font-bold ${rem.done ? 'line-through text-charcoal-400' : 'text-charcoal-900'}`}>
                      {rem.title}
                    </p>
                    <p className="text-[11px] text-charcoal-500">{rem.date}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-lavender-50 px-2.5 py-0.5 text-[10px] font-bold text-lavender-700 uppercase">
                  {rem.type === 'maintenance' && <Wrench className="h-3 w-3" />}
                  {rem.type === 'shopping' && <ShoppingBag className="h-3 w-3" />}
                  {rem.type}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateReminder} className="pt-2 border-t border-cream-200 flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              placeholder="Add shopping item, plumber visit, or calendar event..."
              className="flex-1 rounded-xl border border-cream-300 px-3 py-2"
            />
            <select
              value={remType}
              onChange={(e) => setRemType(e.target.value as any)}
              className="rounded-xl border border-cream-300 px-2.5 py-2 font-semibold"
            >
              <option value="shopping">Shopping</option>
              <option value="maintenance">Maintenance</option>
              <option value="event">Calendar Event</option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-charcoal-900 px-4 py-2 font-bold text-white hover:bg-lavender-600"
            >
              Add
            </button>
          </form>

          {/* Agreed House Rules Box */}
          <div className="rounded-2xl bg-cream-100/80 border border-cream-200 p-4 space-y-1.5 text-xs">
            <p className="font-extrabold text-charcoal-900 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Agreed Household Charter (
              {activeAccount
                ? `${currentUser.fullName.split(' ')[0]} & ${activeAccount.partnerName.split(' ')[0]}`
                : 'Aarav & Rohan'}
              )
            </p>
            <p className="text-charcoal-700">
              1. Quiet hours after 11:30 PM on weeknights • 2. 24-hour heads-up for overnight guests • 3. No unwashed
              cooking pans left overnight • 4. Rent & BESCOM split settled via Roomie Split Account by the{' '}
              {activeAccount ? `${activeAccount.autoSettleDay}th` : '5th'} of every month.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
