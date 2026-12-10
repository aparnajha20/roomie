import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  MessageSquarePlus,
  Wand2,
  Scale,
  ArrowRight,
} from 'lucide-react';
import { UserProfile } from '../types/roomie';
import {
  calculateCompatibility,
  compareTwoRoommatesAI,
  generateRoomieAIBio,
} from '../lib/compatibilityEngine';

interface RoomieAIViewProps {
  currentUser: UserProfile;
  candidates: UserProfile[];
  initialSelectedCandidateId?: string | null;
  onUpdateBio: (newBio: string) => void;
  onSendIcebreakerToChat: (partnerId: string, question: string) => void;
}

export const RoomieAIView: React.FC<RoomieAIViewProps> = ({
  currentUser,
  candidates,
  initialSelectedCandidateId,
  onUpdateBio,
  onSendIcebreakerToChat,
}) => {
  const validCandidates = candidates.filter((c) => c.id !== currentUser.id);
  const [selectedCandAId, setSelectedCandAId] = useState<string>(
    initialSelectedCandidateId || validCandidates[0]?.id || ''
  );
  const [selectedCandBId, setSelectedCandBId] = useState<string>(
    validCandidates[1]?.id || validCandidates[0]?.id || ''
  );
  const [generatedBio, setGeneratedBio] = useState<string>(() => generateRoomieAIBio(currentUser));
  const [bioAppliedNotice, setBioAppliedNotice] = useState(false);

  const candA = validCandidates.find((c) => c.id === selectedCandAId) || validCandidates[0];
  const candB =
    validCandidates.find((c) => c.id === selectedCandBId) ||
    validCandidates[1] ||
    validCandidates[0];

  const reportA = candA ? calculateCompatibility(currentUser, candA) : null;
  const comparison = candA && candB ? compareTwoRoommatesAI(currentUser, candA, candB) : null;

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="rounded-3xl border border-lavender-200 bg-gradient-to-r from-lavender-50 via-white to-coral-50 px-6 py-4 shadow-soft flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-lavender-600 px-3 py-0.5 text-[11px] font-bold text-white">
            <Sparkles className="h-3 w-3" />
            <span>Roomie AI</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-charcoal-900">
            Quick Match Insights & Icebreakers
          </h1>
        </div>
      </div>

      {/* ROW 1: MATCH INSIGHTS + QUICK ICEBREAKERS */}
      {candA && reportA && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-charcoal-900">
                Match with {candA.fullName} ({reportA.overallScore}%)
              </h2>
              <select
                aria-label="Select roommate to analyze"
                value={selectedCandAId}
                onChange={(e) => setSelectedCandAId(e.target.value)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-bold text-charcoal-800"
              >
                {validCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.currentCity})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-1.5">
                <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                  Where You Match
                </h3>
                <ul className="space-y-1 text-xs text-charcoal-800">
                  {reportA.matchingPoints.slice(0, 3).map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-1.5">
                <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  Discuss Ahead
                </h3>
                <ul className="space-y-1 text-xs text-charcoal-800">
                  {reportA.conflictingPoints.length > 0 ? (
                    reportA.conflictingPoints.slice(0, 2).map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-charcoal-600">
                      No major conflicts! Align on chore rotation before move-in.
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Quick Icebreakers */}
          <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-3">
            <h2 className="text-base font-extrabold text-charcoal-900">
              Ask {candA.fullName.split(' ')[0]} in Chat
            </h2>
            <div className="space-y-2">
              {reportA.discussionPrompts.slice(0, 3).map((q) => (
                <div
                  key={q}
                  className="rounded-2xl border border-cream-200 bg-cream-50/70 p-3 text-xs text-charcoal-800 flex items-center justify-between gap-2"
                >
                  <span className="line-clamp-2">“{q}”</span>
                  <button
                    type="button"
                    onClick={() => onSendIcebreakerToChat(candA.id, q)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-lavender-600 transition"
                  >
                    <MessageSquarePlus className="h-3 w-3" />
                    Send
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ROW 2: COMPACT COMPARE + SHORT BIO BUILDER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {comparison && candA && candB && (
          <div className="lg:col-span-7 rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-charcoal-900 flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-lavender-600" />
                Compare Two Roommates
              </span>
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <select
                  aria-label="First candidate to compare"
                  value={selectedCandAId}
                  onChange={(e) => setSelectedCandAId(e.target.value)}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-2.5 py-1.5"
                >
                  {validCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName.split(' ')[0]}
                    </option>
                  ))}
                </select>
                <span className="text-charcoal-400">vs</span>
                <select
                  aria-label="Second candidate to compare"
                  value={selectedCandBId}
                  onChange={(e) => setSelectedCandBId(e.target.value)}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-2.5 py-1.5"
                >
                  {validCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName.split(' ')[0]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-3.5 space-y-1.5">
              <p className="text-xs font-extrabold text-charcoal-900">{comparison.verdictTitle}</p>
              <ul className="space-y-1 text-xs text-charcoal-700">
                {comparison.comparisonBullets.map((b) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <ArrowRight className="h-3 w-3 text-lavender-600 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Short Bio Builder */}
        <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-sm font-extrabold text-charcoal-900 flex items-center gap-1.5">
              <Wand2 className="h-4 w-4 text-lavender-600" />
              Quick Bio Generator
            </span>
            <textarea
              rows={3}
              value={generatedBio}
              onChange={(e) => setGeneratedBio(e.target.value)}
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 p-3 text-xs text-charcoal-900 focus:border-lavender-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            {bioAppliedNotice && (
              <p className="text-[11px] font-bold text-emerald-700">✓ Bio updated!</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGeneratedBio(generateRoomieAIBio(currentUser))}
                className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBio(generatedBio);
                  setBioAppliedNotice(true);
                  setTimeout(() => setBioAppliedNotice(false), 2500);
                }}
                className="flex-1 rounded-xl bg-lavender-600 py-2 text-xs font-bold text-white hover:bg-lavender-700 transition"
              >
                Save to My Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
