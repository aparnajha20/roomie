import React, { useState } from 'react';
import {
  Heart,
  X,
  Star,
  Bookmark,
  ShieldCheck,
  MapPin,
  Calendar,
  Sparkles,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Flag,
  MessageCircle,
  Eye,
  LayoutGrid,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { Dealbreakers, UserProfile } from '../types/roomie';
import { calculateCompatibility } from '../lib/compatibilityEngine';
import { SUPPORTED_CITIES } from '../data/demoData';
import { LightDismissDialog } from './LightDismissDialog';

interface DiscoverRoommatesViewProps {
  currentUser: UserProfile;
  candidates: UserProfile[];
  likedIds: string[];
  superLikedIds: string[];
  passedIds: string[];
  savedProfileIds: string[];
  onSwipe: (targetId: string, action: 'like' | 'super_like' | 'pass') => void;
  onResetPassed: () => void;
  onToggleSaveProfile: (targetId: string) => void;
  onUpdateDealbreakers: (updated: Partial<Dealbreakers>) => void;
  onOpenChatWith: (targetId: string) => void;
  onOpenReportModal: (targetId: string, targetName: string, type: 'profile' | 'property') => void;
  onAskRoomieAI: (targetId: string) => void;
  onRefreshProfiles?: () => Promise<void> | void;
}

export const DiscoverRoommatesView: React.FC<DiscoverRoommatesViewProps> = ({
  currentUser,
  candidates,
  likedIds,
  superLikedIds,
  passedIds,
  savedProfileIds,
  onSwipe,
  onResetPassed,
  onToggleSaveProfile,
  onUpdateDealbreakers,
  onOpenChatWith,
  onOpenReportModal,
  onAskRoomieAI,
  onRefreshProfiles,
}) => {
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(60000);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [roomStatusFilter, setRoomStatusFilter] = useState<'all' | 'has_room' | 'team_up'>('all');
  const [excludeDealbreakers, setExcludeDealbreakers] = useState<boolean>(true);
  const [displayMode, setDisplayMode] = useState<'deck' | 'grid'>('deck');
  const [showFiltersPanel, setShowFiltersPanel] = useState<boolean>(false);
  const [inspectedCandidate, setInspectedCandidate] = useState<UserProfile | null>(null);
  const [photoIdx, setPhotoIdx] = useState<number>(0);

  // Compute live compatibility reports for every candidate (never show current user)
  const enrichedCandidates = candidates
    .filter(
      (c) =>
        c.id !== currentUser.id &&
        c.email.toLowerCase() !== currentUser.email.toLowerCase() &&
        c.accountStatus === 'active'
    )
    .map((candidate) => ({
      candidate,
      report: calculateCompatibility(currentUser, candidate),
    }))
    .filter(({ candidate, report }) => {
      if (cityFilter !== 'All' && candidate.currentCity !== cityFilter) return false;
      if (candidate.monthlyBudgetMin > maxBudgetFilter) return false;
      if (roomStatusFilter === 'has_room' && !candidate.hasRoom) return false;
      if (roomStatusFilter === 'team_up' && candidate.hasRoom) return false;
      if (excludeDealbreakers && report.dealbreakerTriggered) return false;
      return true;
    })
    .sort((a, b) => b.report.overallScore - a.report.overallScore);

  const deckQueue = enrichedCandidates.filter(
    ({ candidate }) =>
      !passedIds.includes(candidate.id) &&
      !likedIds.includes(candidate.id) &&
      !superLikedIds.includes(candidate.id)
  );

  const activeDeckItem = deckQueue[0] || null;

  return (
    <div className="space-y-6">
      {/* Top Filter & Dealbreaker Header */}
      <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-charcoal-900">Discover Compatible Roommates</h1>
              <span className="rounded-full bg-lavender-100 px-3 py-0.5 text-xs font-extrabold text-lavender-700">
                {enrichedCandidates.length} Matches
              </span>
            </div>
            <p className="text-xs text-charcoal-600 mt-0.5">
              Ranked dynamically using your 55 lifestyle answers and weighted compatibility engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* City Selector */}
            <select
              aria-label="Filter by city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-2xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-xs font-bold text-charcoal-800"
            >
              <option value="All">All Cities (India)</option>
              {SUPPORTED_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Room Status Selector */}
            <select
              aria-label="Filter by room availability"
              value={roomStatusFilter}
              onChange={(e) => setRoomStatusFilter(e.target.value as any)}
              className="rounded-2xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-xs font-bold text-charcoal-800"
            >
              <option value="all">Has Room or Team-Up</option>
              <option value="has_room">Has an Available Room</option>
              <option value="team_up">Looking to Rent Together</option>
            </select>

            {/* Dealbreaker Filter Drawer Button */}
            <button
              type="button"
              onClick={() => setShowFiltersPanel((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold transition ${
                showFiltersPanel
                  ? 'border-lavender-600 bg-lavender-50 text-lavender-700'
                  : 'border-cream-300 bg-white text-charcoal-800 hover:bg-cream-100'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Dealbreakers & Budget</span>
            </button>

            {onRefreshProfiles && (
              <button
                type="button"
                disabled={refreshing}
                onClick={async () => {
                  setRefreshing(true);
                  try {
                    await onRefreshProfiles();
                  } finally {
                    setRefreshing(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100 disabled:opacity-60 transition"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            )}

            {/* Deck vs Grid View Switch */}
            <div className="rounded-2xl bg-cream-100 p-1 flex text-xs font-bold">
              <button
                type="button"
                onClick={() => setDisplayMode('deck')}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 transition ${
                  displayMode === 'deck' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Swipe Card
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('grid')}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 transition ${
                  displayMode === 'grid' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Compare Grid
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Dealbreakers & Budget Panel */}
        {showFiltersPanel && (
          <div className="pt-4 border-t border-cream-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Max Monthly Rent Budget</span>
                <span className="text-lavender-700">Up to ₹{maxBudgetFilter.toLocaleString('en-IN')}/mo</span>
              </div>
              <input
                type="range"
                min={8000}
                max={60000}
                step={1000}
                value={maxBudgetFilter}
                onChange={(e) => setMaxBudgetFilter(Number(e.target.value))}
                className="w-full accent-lavender-600"
              />
            </div>

            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-charcoal-800">
                  Mandatory Dealbreakers (Auto-excludes incompatible profiles):
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-lavender-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeDealbreakers}
                    onChange={(e) => setExcludeDealbreakers(e.target.checked)}
                    className="accent-lavender-600 rounded"
                  />
                  Auto-hide dealbreaker conflicts
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'noSmoking', label: 'Non-Smoker Only' },
                  { key: 'noDrinking', label: 'Alcohol-Free Only' },
                  { key: 'vegetarianOnly', label: 'Strictly Vegetarian' },
                  { key: 'noPets', label: 'No Pets' },
                  { key: 'noOvernightGuests', label: 'No Overnight Guests' },
                  { key: 'sameGenderOnly', label: 'Same Gender Only' },
                ].map((item) => {
                  const active = currentUser.dealbreakers[item.key as keyof Dealbreakers];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        onUpdateDealbreakers({ [item.key]: !active } as Partial<Dealbreakers>)
                      }
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                        active
                          ? 'bg-coral-500 text-white border-coral-500'
                          : 'bg-cream-50 text-charcoal-700 border-cream-300 hover:border-lavender-400'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SWIPE DECK MODE */}
      {displayMode === 'deck' ? (
        activeDeckItem ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Tinder/Bumble-Style Main Profile Card */}
            <div className="lg:col-span-7 rounded-[2rem] border border-cream-200 bg-white overflow-hidden shadow-card">
              <div className="relative h-96 bg-charcoal-900">
                <img
                  src={activeDeckItem.candidate.photos[photoIdx % activeDeckItem.candidate.photos.length]}
                  alt={activeDeckItem.candidate.fullName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/20 to-transparent" />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  {activeDeckItem.candidate.emailVerified && activeDeckItem.candidate.phoneVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/95 px-3 py-1 text-xs font-bold text-white shadow">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Profile
                    </span>
                  )}
                  {activeDeckItem.candidate.hasRoom && (
                    <span className="rounded-full bg-lavender-600/95 px-3 py-1 text-xs font-bold text-white shadow">
                      Has Available Room
                    </span>
                  )}
                  <span className="rounded-full bg-charcoal-900/75 px-3 py-1 text-[11px] font-semibold text-cream-100 backdrop-blur-sm">
                    Active Member
                  </span>
                </div>

                {/* Top Right Compatibility Score */}
                <div className="absolute top-4 right-4 rounded-2xl bg-white/95 px-4 py-2 shadow-lg backdrop-blur-md">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-lavender-600" />
                    <span className="text-base font-extrabold text-charcoal-900">
                      {activeDeckItem.report.overallScore}% Match
                    </span>
                  </div>
                </div>

                {/* Photo Switcher Dots */}
                {activeDeckItem.candidate.photos.length > 1 && (
                  <div className="absolute top-16 left-4 flex gap-1.5">
                    {activeDeckItem.candidate.photos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPhotoIdx(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          photoIdx % activeDeckItem.candidate.photos.length === idx
                            ? 'w-7 bg-white'
                            : 'w-2 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Bottom Overlay Identity */}
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-3xl font-extrabold">
                      {activeDeckItem.candidate.fullName}, {activeDeckItem.candidate.age}
                    </h2>
                    <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur-md">
                      ₹{activeDeckItem.candidate.monthlyBudgetMin.toLocaleString('en-IN')}–₹
                      {activeDeckItem.candidate.monthlyBudgetMax.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-cream-100 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-coral-400" />
                      {activeDeckItem.candidate.preferredLocality}, {activeDeckItem.candidate.currentCity}
                    </span>
                    <span>•</span>
                    <span>
                      {activeDeckItem.candidate.occupation} @ {activeDeckItem.candidate.organization}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-lavender-300" />
                      Move: {activeDeckItem.candidate.moveInDate}
                    </span>
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap gap-2">
                  {activeDeckItem.candidate.lifestyleTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-lavender-50 border border-lavender-200 px-3 py-1 text-xs font-bold text-lavender-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-charcoal-700 leading-relaxed">{activeDeckItem.candidate.bio}</p>

                {/* Primary Swipe Action Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200">
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoIdx(0);
                      onSwipe(activeDeckItem.candidate.id, 'pass');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-cream-300 bg-white py-3.5 text-xs font-extrabold text-charcoal-700 hover:bg-cream-100 transition"
                  >
                    <X className="h-4 w-4" />
                    Pass
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPhotoIdx(0);
                      onSwipe(activeDeckItem.candidate.id, 'super_like');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-lavender-300 bg-lavender-50 px-4 py-3.5 text-xs font-extrabold text-lavender-700 hover:bg-lavender-100 transition"
                  >
                    <Star className="h-4 w-4 fill-current" />
                    Super Like
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPhotoIdx(0);
                      onSwipe(activeDeckItem.candidate.id, 'like');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-coral-500 py-3.5 text-xs font-extrabold text-white shadow-md hover:bg-coral-600 transition"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                    Like & Match
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs font-bold text-charcoal-600 pt-1">
                  <button
                    type="button"
                    onClick={() => setInspectedCandidate(activeDeckItem.candidate)}
                    className="inline-flex items-center gap-1.5 text-lavender-600 hover:underline"
                  >
                    <Eye className="h-4 w-4" />
                    View Full 5-Section Profile & Answers
                  </button>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onToggleSaveProfile(activeDeckItem.candidate.id)}
                      className={`inline-flex items-center gap-1 ${
                        savedProfileIds.includes(activeDeckItem.candidate.id)
                          ? 'text-lavender-600'
                          : 'hover:text-charcoal-900'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                      {savedProfileIds.includes(activeDeckItem.candidate.id) ? 'Saved' : 'Save'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenReportModal(
                          activeDeckItem.candidate.id,
                          activeDeckItem.candidate.fullName,
                          'profile'
                        )
                      }
                      className="inline-flex items-center gap-1 text-charcoal-500 hover:text-coral-600"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Weighted Compatibility Report Card */}
            <div className="lg:col-span-5 rounded-[2rem] border border-cream-200 bg-white p-6 shadow-soft space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                    Compatibility Report
                  </span>
                  <h3 className="text-xl font-extrabold text-charcoal-900">
                    Why you & {activeDeckItem.candidate.fullName.split(' ')[0]} match at{' '}
                    {activeDeckItem.report.overallScore}%
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onAskRoomieAI(activeDeckItem.candidate.id)}
                  className="rounded-xl bg-lavender-50 border border-lavender-200 px-3 py-1.5 text-xs font-bold text-lavender-700 hover:bg-lavender-100 transition"
                >
                  Ask Roomie AI →
                </button>
              </div>

              <div className="rounded-2xl bg-lavender-50/80 border border-lavender-200 p-4 text-xs text-charcoal-800 leading-relaxed">
                {activeDeckItem.report.summaryText}
              </div>

              {/* Matching Highlights */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Where Your Lifestyles Align
                </p>
                <div className="space-y-1.5">
                  {activeDeckItem.report.matchingPoints.map((pt) => (
                    <div key={pt} className="flex items-start gap-2 text-xs text-charcoal-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discussion Prompts */}
              <div className="space-y-2 pt-2 border-t border-cream-200">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  Questions to Discuss Before Moving In
                </p>
                <div className="space-y-1.5">
                  {activeDeckItem.report.discussionPrompts.map((q) => (
                    <div key={q} className="flex items-start gap-2 text-xs text-charcoal-700">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : enrichedCandidates.length === 0 &&
          candidates.filter(
            (c) =>
              c.id !== currentUser.id &&
              c.email.toLowerCase() !== currentUser.email.toLowerCase()
          ).length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white p-12 text-center space-y-3">
            <Sparkles className="h-10 w-10 text-lavender-600 mx-auto" />
            <h2 className="text-xl font-extrabold text-charcoal-900">
              No other registered roommate profiles yet
            </h2>
            <p className="text-xs text-charcoal-600 max-w-md mx-auto">
              All fake/demo profiles have been removed. Real verified roommates will show up here as more people sign up on Roomie.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border border-cream-200 bg-white p-12 text-center space-y-4">
            <Sparkles className="h-10 w-10 text-lavender-600 mx-auto" />
            <h2 className="text-xl font-extrabold text-charcoal-900">
              You’ve reviewed all roommates in this filter!
            </h2>
            <p className="text-xs text-charcoal-600 max-w-md mx-auto">
              Reset your passed cards, broaden your city/budget filters, or switch to Compare Grid view to revisit everyone.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={onResetPassed}
                className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-5 py-2.5 text-xs font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Review Passed Profiles Again
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('grid')}
                className="rounded-full border border-cream-300 bg-white px-5 py-2.5 text-xs font-bold text-charcoal-800"
              >
                Switch to Grid View
              </button>
            </div>
          </div>
        )
      ) : enrichedCandidates.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-cream-300 bg-white p-12 text-center space-y-3">
          <Sparkles className="h-10 w-10 text-lavender-600 mx-auto" />
          <h2 className="text-xl font-extrabold text-charcoal-900">
            No roommate profiles match right now
          </h2>
          <p className="text-xs text-charcoal-600 max-w-md mx-auto">
            Only real registered profiles appear here. Try widening your filters or check back as new members join.
          </p>
        </div>
      ) : (
        /* GRID MODE */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrichedCandidates.map(({ candidate, report }) => {
            const isLiked = likedIds.includes(candidate.id) || superLikedIds.includes(candidate.id);
            const isSaved = savedProfileIds.includes(candidate.id);
            return (
              <div
                key={candidate.id}
                className="rounded-3xl border border-cream-200 bg-white overflow-hidden shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60">
                    <img
                      src={candidate.photos[0]}
                      alt={candidate.fullName}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-emerald-500/95 px-2.5 py-1 text-[11px] font-bold text-white flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </div>
                    <div className="absolute top-3 right-3 rounded-full bg-lavender-600 px-3 py-1 text-xs font-extrabold text-white shadow">
                      {report.overallScore}% Match
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-lg font-extrabold text-charcoal-900">
                        {candidate.fullName}, {candidate.age}
                      </h3>
                      <span className="text-xs font-bold text-lavender-700">
                        ₹{(candidate.monthlyBudgetMin / 1000).toFixed(0)}k–₹
                        {(candidate.monthlyBudgetMax / 1000).toFixed(0)}k
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-600">
                      {candidate.occupation} • {candidate.preferredLocality}, {candidate.currentCity}
                    </p>
                    <p className="text-xs text-charcoal-700 line-clamp-2">{candidate.bio}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {candidate.lifestyleTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold text-charcoal-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectedCandidate(candidate)}
                      className="flex-1 rounded-xl border border-cream-300 bg-white py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100"
                    >
                      Full Profile
                    </button>
                    {isLiked ? (
                      <button
                        type="button"
                        onClick={() => onOpenChatWith(candidate.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-lavender-600 py-2 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Chat Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSwipe(candidate.id, 'like')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-coral-500 py-2 text-xs font-bold text-white hover:bg-coral-600"
                      >
                        <Heart className="h-3.5 w-3.5 fill-current" />
                        Like
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleSaveProfile(candidate.id)}
                      aria-label="Save profile"
                      className={`rounded-xl border px-3 py-2 ${
                        isSaved
                          ? 'border-lavender-600 bg-lavender-50 text-lavender-700'
                          : 'border-cream-300 text-charcoal-600'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL 5-SECTION PROFILE & COMPATIBILITY MODAL */}
      {inspectedCandidate && (
        <LightDismissDialog
          open={Boolean(inspectedCandidate)}
          onClose={() => setInspectedCandidate(null)}
          title={`${inspectedCandidate.fullName}, ${inspectedCandidate.age}`}
          subtitle={`${inspectedCandidate.occupation} @ ${inspectedCandidate.organization} • ${inspectedCandidate.preferredLocality}, ${inspectedCandidate.currentCity}`}
          maxWidthClass="max-w-3xl"
        >
          {(() => {
            const rep = calculateCompatibility(currentUser, inspectedCandidate);
            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5">
                    <img
                      src={inspectedCandidate.photos[0]}
                      alt={inspectedCandidate.fullName}
                      {...({ fetchpriority: 'low' } as any)}
                      className="h-60 w-full object-cover rounded-2xl"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-lavender-100 px-3.5 py-1 text-xs font-extrabold text-lavender-800">
                      <Sparkles className="h-4 w-4 text-lavender-600" />
                      {rep.overallScore}% Overall Compatibility
                    </div>
                    <p className="text-xs text-charcoal-700 leading-relaxed">{rep.summaryText}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-cream-100 p-2.5">
                        <span className="block text-[10px] font-bold uppercase text-charcoal-500">Monthly Budget</span>
                        <span className="font-bold text-charcoal-900">
                          ₹{inspectedCandidate.monthlyBudgetMin.toLocaleString('en-IN')}–₹
                          {inspectedCandidate.monthlyBudgetMax.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="rounded-xl bg-cream-100 p-2.5">
                        <span className="block text-[10px] font-bold uppercase text-charcoal-500">Move-in Timeline</span>
                        <span className="font-bold text-charcoal-900">{inspectedCandidate.moveInDate}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5 Required Profile Sections (Section 7 of Prompt) */}
                <div className="space-y-4">
                  <div className="rounded-2xl border border-cream-200 bg-white p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-lavender-600 mb-1">
                      1. About Me
                    </h4>
                    <p className="text-xs text-charcoal-700 leading-relaxed">
                      {inspectedCandidate.aboutMe || inspectedCandidate.bio}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-cream-200 bg-white p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-lavender-600 mb-2">
                      2. My Lifestyle & Daily Habits
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                      <div>
                        <span className="text-charcoal-500 block">Chronotype:</span>
                        <span className="font-bold">{inspectedCandidate.quizAnswers.q1}</span>
                      </div>
                      <div>
                        <span className="text-charcoal-500 block">Sleep Schedule:</span>
                        <span className="font-bold">{inspectedCandidate.quizAnswers.q33}</span>
                      </div>
                      <div>
                        <span className="text-charcoal-500 block">Cleanliness:</span>
                        <span className="font-bold">{inspectedCandidate.quizAnswers.q12}</span>
                      </div>
                      <div>
                        <span className="text-charcoal-500 block">Food Preference:</span>
                        <span className="font-bold">{inspectedCandidate.quizAnswers.q17}</span>
                      </div>
                      <div>
                        <span className="text-charcoal-500 block">Smoking / Drinking:</span>
                        <span className="font-bold">
                          {inspectedCandidate.privacy.hideSmokingDrinking
                            ? 'Private (Matched via Engine)'
                            : `${inspectedCandidate.quizAnswers.q6} / ${inspectedCandidate.quizAnswers.q8}`}
                        </span>
                      </div>
                      <div>
                        <span className="text-charcoal-500 block">Overnight Guests:</span>
                        <span className="font-bold">{inspectedCandidate.quizAnswers.q23}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-cream-200 bg-white p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-lavender-600 mb-2">
                      3. My Living & Room Preferences
                    </h4>
                    <p className="text-xs text-charcoal-700">
                      Accommodation: <strong>{inspectedCandidate.quizAnswers.q42}</strong> • Bathroom:{' '}
                      <strong>{inspectedCandidate.quizAnswers.q43}</strong> • Furnishing:{' '}
                      <strong>{inspectedCandidate.quizAnswers.q44}</strong>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-cream-200 bg-white p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-coral-600 mb-1">
                      4. My Dealbreakers & Non-Negotiables
                    </h4>
                    <p className="text-xs text-charcoal-700">
                      Biggest Pet Peeve: <strong>{inspectedCandidate.quizAnswers.q30}</strong> • Cannot compromise on:{' '}
                      <strong>{inspectedCandidate.quizAnswers.q31}</strong>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-cream-200 bg-white p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
                      5. What I Am Looking For
                    </h4>
                    <p className="text-xs text-charcoal-700 leading-relaxed">
                      {inspectedCandidate.whatImLookingFor}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const id = inspectedCandidate.id;
                      setInspectedCandidate(null);
                      onSwipe(id, 'like');
                      onOpenChatWith(id);
                    }}
                    className="rounded-full bg-coral-500 px-6 py-2.5 text-xs font-bold text-white hover:bg-coral-600 transition"
                  >
                    Match & Message {inspectedCandidate.fullName.split(' ')[0]}
                  </button>
                </div>
              </div>
            );
          })()}
        </LightDismissDialog>
      )}
    </div>
  );
};
