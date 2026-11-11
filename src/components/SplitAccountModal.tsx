import React, { useEffect, useState } from 'react';
import { Wallet, Sparkles, ShieldCheck, ArrowRight, Percent, Landmark } from 'lucide-react';
import { LightDismissDialog } from './LightDismissDialog';
import { SplitAccount, UserProfile } from '../types/roomie';

interface SplitAccountModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  matchedProfiles: UserProfile[];
  initialPartner?: UserProfile | null;
  onCreateSplitAccount: (account: SplitAccount) => void;
}

export const SplitAccountModal: React.FC<SplitAccountModalProps> = ({
  open,
  onClose,
  currentUser,
  matchedProfiles,
  initialPartner,
  onCreateSplitAccount,
}) => {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    initialPartner?.id || matchedProfiles[0]?.id || ''
  );
  const [accountName, setAccountName] = useState<string>('');
  const [yourUpiId, setYourUpiId] = useState<string>(
    `${currentUser.fullName.split(' ')[0].toLowerCase()}@okicici`
  );
  const [partnerUpiId, setPartnerUpiId] = useState<string>('');
  const [defaultYourSplitPct, setDefaultYourSplitPct] = useState<number>(50);
  const [monthlyRentTotal, setMonthlyRentTotal] = useState<number>(36000);
  const [initialPoolDeposit, setInitialPoolDeposit] = useState<number>(4000);
  const [autoSettleDay, setAutoSettleDay] = useState<number>(5);

  const selectedPartner =
    matchedProfiles.find((p) => p.id === selectedPartnerId) ||
    initialPartner ||
    matchedProfiles[0] ||
    null;

  useEffect(() => {
    if (initialPartner) {
      setSelectedPartnerId(initialPartner.id);
    }
  }, [initialPartner]);

  useEffect(() => {
    if (!selectedPartner) return;
    const firstMe = currentUser.fullName.split(' ')[0];
    const firstPartner = selectedPartner.fullName.split(' ')[0];
    const loc = selectedPartner.preferredLocality.split('/')[0].trim();
    setAccountName(`${firstMe} & ${firstPartner} — ${loc} Split Account`);
    setPartnerUpiId(`${firstPartner.toLowerCase()}@okhdfcbank`);
    setMonthlyRentTotal(currentUser.monthlyBudgetMax + selectedPartner.monthlyBudgetMin);
  }, [selectedPartner, currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;

    const firstMe = currentUser.fullName.split(' ')[0].toLowerCase();
    const firstPartner = selectedPartner.fullName.split(' ')[0].toLowerCase();

    const newAccount: SplitAccount = {
      id: `split-${selectedPartner.id}-${Date.now()}`,
      accountName:
        accountName.trim() ||
        `${currentUser.fullName.split(' ')[0]} & ${selectedPartner.fullName.split(' ')[0]} Split Account`,
      accountHandle: `${firstMe}.${firstPartner}@roomiepay`,
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.fullName,
      partnerAvatar: selectedPartner.photos[0],
      city: selectedPartner.currentCity,
      locality: selectedPartner.preferredLocality,
      yourUpiId: yourUpiId.trim() || `${firstMe}@okicici`,
      partnerUpiId: partnerUpiId.trim() || `${firstPartner}@okhdfcbank`,
      defaultYourSplitPct,
      monthlyRentTotal: Number(monthlyRentTotal),
      autoSettleDay: Number(autoSettleDay),
      sharedPoolBalance: Number(initialPoolDeposit),
      createdAt: 'Created just now (Post-Match)',
      status: 'active',
      settlements:
        Number(initialPoolDeposit) > 0
          ? [
              {
                id: `set-init-${Date.now()}`,
                date: 'Just now',
                description: 'Initial Joint Household Pool Deposit (50/50 Contribution)',
                amount: Number(initialPoolDeposit),
                fromName: `${currentUser.fullName.split(' ')[0]} & ${selectedPartner.fullName.split(' ')[0]}`,
                toName: 'Roomie Joint Split Pool',
                method: 'UPI Linked Setup',
              },
            ]
          : [],
    };

    onCreateSplitAccount(newAccount);
    onClose();
  };

  return (
    <LightDismissDialog
      open={open}
      onClose={onClose}
      title="Create Joint Roommate Split Account"
      subtitle="Unlocked after matching! Set up automated rent, utility, maid, and grocery splitting with your matched roommate."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Matched Roommate Selector */}
        <div className="rounded-2xl border border-lavender-200 bg-lavender-50/80 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {selectedPartner && (
              <img
                src={selectedPartner.photos[0]}
                alt={selectedPartner.fullName}
                className="h-12 w-12 rounded-2xl object-cover border-2 border-lavender-500"
              />
            )}
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-lavender-700">
                <Sparkles className="h-3.5 w-3.5" />
                Post-Match Split Account Partner
              </span>
              <select
                aria-label="Select matched roommate for split account"
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-lavender-300 bg-white px-3 py-1.5 text-xs font-extrabold text-charcoal-900"
              >
                {matchedProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.preferredLocality}, {p.currentCity})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Account Title */}
        <div className="roomie-field">
          <label htmlFor="split-account-name" className="font-bold block mb-1 text-charcoal-800">
            Joint Split Account Name
          </label>
          <input
            id="split-account-name"
            type="text"
            required
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="e.g., Aarav & Rohan — Indiranagar 2BHK Split Account"
            className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-xs font-semibold"
          />
        </div>

        {/* Linked UPI Handles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="your-upi" className="font-bold block mb-1 text-charcoal-800">
              Your Linked UPI ID
            </label>
            <input
              id="your-upi"
              type="text"
              required
              value={yourUpiId}
              onChange={(e) => setYourUpiId(e.target.value)}
              placeholder="you@okicici"
              className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2"
            />
          </div>
          <div>
            <label htmlFor="partner-upi" className="font-bold block mb-1 text-charcoal-800">
              {selectedPartner ? `${selectedPartner.fullName.split(' ')[0]}’s UPI ID` : 'Roommate UPI ID'}
            </label>
            <input
              id="partner-upi"
              type="text"
              required
              value={partnerUpiId}
              onChange={(e) => setPartnerUpiId(e.target.value)}
              placeholder="roommate@okhdfcbank"
              className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2"
            />
          </div>
        </div>

        {/* Rent & Initial Shared Household Pool */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="rent-total" className="font-bold block mb-1 text-charcoal-800">
              Total Flat Rent (₹/mo)
            </label>
            <input
              id="rent-total"
              type="number"
              min={5000}
              required
              value={monthlyRentTotal}
              onChange={(e) => setMonthlyRentTotal(Number(e.target.value))}
              className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 font-bold"
            />
          </div>
          <div>
            <label htmlFor="pool-deposit" className="font-bold block mb-1 text-charcoal-800">
              Joint Kitchen/Maid Pool (₹)
            </label>
            <input
              id="pool-deposit"
              type="number"
              min={0}
              value={initialPoolDeposit}
              onChange={(e) => setInitialPoolDeposit(Number(e.target.value))}
              className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 font-bold"
            />
          </div>
          <div>
            <label htmlFor="settle-day" className="font-bold block mb-1 text-charcoal-800">
              Monthly Auto-Split Day
            </label>
            <select
              id="settle-day"
              value={autoSettleDay}
              onChange={(e) => setAutoSettleDay(Number(e.target.value))}
              className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 font-bold"
            >
              <option value={1}>1st of every month</option>
              <option value={5}>5th of every month</option>
              <option value={10}>10th of every month</option>
            </select>
          </div>
        </div>

        {/* Default Split Ratio Slider */}
        <div className="rounded-2xl border border-cream-200 bg-cream-50 p-4 space-y-2">
          <div className="flex items-center justify-between font-bold">
            <span className="flex items-center gap-1.5 text-charcoal-900">
              <Percent className="h-3.5 w-3.5 text-lavender-600" />
              Default Split Ratio
            </span>
            <span className="text-lavender-700">
              You: {defaultYourSplitPct}% (₹
              {Math.round((monthlyRentTotal * defaultYourSplitPct) / 100).toLocaleString('en-IN')}) •{' '}
              {selectedPartner?.fullName.split(' ')[0] || 'Roommate'}: {100 - defaultYourSplitPct}% (₹
              {(
                monthlyRentTotal - Math.round((monthlyRentTotal * defaultYourSplitPct) / 100)
              ).toLocaleString('en-IN')}
              )
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={70}
            step={5}
            value={defaultYourSplitPct}
            onChange={(e) => setDefaultYourSplitPct(Number(e.target.value))}
            className="w-full accent-lavender-600"
          />
          <p className="text-[11px] text-charcoal-500">
            Use 50/50 for equal rooms, or adjust (e.g., 55/45) if one roommate gets the master bedroom with an
            attached bathroom & balcony.
          </p>
        </div>

        {/* Security Note */}
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2 text-[11px] text-emerald-900">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Consent-First Joint Ledger:</strong> Creating a Roomie Split Account tracks shared rent, BESCOM
            electricity, maid, and grocery splits transparently without auto-charging your bank account without your
            approval.
          </span>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-lavender-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-lavender-700 transition"
        >
          <Landmark className="h-4 w-4" />
          <span>Activate Joint Split Account</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </LightDismissDialog>
  );
};
