import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  MessageSquarePlus,
  ShieldAlert,
  Wand2,
  Scale,
  ArrowRight,
  Info,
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

const CONFLICT_PLAYBOOK = [
  {
    topic: 'Cleaning Disputes & Dishes in the Sink',
    rule: 'The 12-Hour Sink Rule + Shared Househelp',
    script:
      '“Hey! Since both of us have busy workdays, can we agree that any cooking pots or plates in the sink get rinsed before 11 PM so we wake up to a fresh kitchen?”',
  },
  {
    topic: 'Late-Night Noise & WFH Calls',
    rule: 'Headphones After 11:00 PM on Weeknights',
    script:
      '“I have an early 8:30 AM standup tomorrow — totally cool if you’re gaming or working late, could we just switch to headphones after 11 PM?”',
  },
  {
    topic: 'Rent & Utility Bill Delays',
    rule: 'Automated 1st-of-Month Split via Roomie Shared Living',
    script:
      '“Let’s log BESCOM electricity, Wi-Fi, and maid salary in our Roomie Shared Living ledger on the 1st of every month so neither of us has to chase reminders.”',
  },
  {
    topic: 'Overnight Guests & Partner Visits',
    rule: '24-Hour Heads-Up in Our Flatmate Chat',
    script:
      '“Friends and partners are always welcome! Let’s just drop a quick text 24 hours ahead for overnight stays so we can plan bathroom and kitchen schedules smoothly.”',
  },
  {
    topic: 'Shared Groceries & Kitchen Expenses',
    rule: 'Shared Staples (Oil, Spices, Milk, Coffee) + Separate Personal Snacks',
    script:
      '“Let’s split staples like cooking oil, masala, dish soap, and filter coffee 50/50, and buy specialty snacks or protein powders individually.”',
  },
  {
    topic: 'Personal Space & Social Battery Boundaries',
    rule: 'Closed Door = Deep Focus / Recharge Time',
    script:
      '“Sometimes after a long day I just need an hour of quiet recharge time — if my bedroom door is closed, it’s never personal!”',
  },
];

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
  const candB = validCandidates.find((c) => c.id === selectedCandBId) || validCandidates[1] || validCandidates[0];

  const reportA = candA ? calculateCompatibility(currentUser, candA) : null;
  const comparison = candA && candB ? compareTwoRoommatesAI(currentUser, candA, candB) : null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-lavender-200 bg-gradient-to-r from-lavender-50 via-white to-coral-50 p-6 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-lavender-600 px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Roomie AI Assistant</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-charcoal-900">
              Smarter Roommate Decisions & Conflict-Free Co-Living
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
              Powered by your 55 questionnaire responses. Roomie AI explains lifestyle alignment and communication
              prompts — never making discriminatory or personal judgments.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION A & B: COMPATIBILITY EXPLANATION + CONVERSATION STARTERS */}
      {candA && reportA && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                  A. AI Compatibility Explanation
                </span>
                <h2 className="text-xl font-extrabold text-charcoal-900">
                  Deep-Dive Analysis with {candA.fullName}
                </h2>
              </div>

              <select
                aria-label="Select roommate to analyze"
                value={selectedCandAId}
                onChange={(e) => setSelectedCandAId(e.target.value)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-xs font-bold text-charcoal-800"
              >
                {validCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    Analyze: {c.fullName} ({c.currentCity})
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl bg-lavender-50/90 border border-lavender-200 p-4 text-xs text-charcoal-900 leading-relaxed">
              <p className="font-extrabold text-lavender-800 mb-1">
                Overall Score: {reportA.overallScore}% Compatibility
              </p>
              <p>{reportA.summaryText}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Where You Match
                </h3>
                <ul className="space-y-1.5 text-xs text-charcoal-800">
                  {reportA.matchingPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                  Where You Differ / Potential Conflicts
                </h3>
                <ul className="space-y-1.5 text-xs text-charcoal-800">
                  {reportA.conflictingPoints.length > 0 ? (
                    reportA.conflictingPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-charcoal-600">
                      Zero major lifestyle conflicts detected! Discuss routine chore rotation before move-in.
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* B. CONVERSATION STARTERS */}
          <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-coral-500">
                  B. AI Conversation Starters
                </span>
                <h2 className="text-xl font-extrabold text-charcoal-900">
                  Questions to Ask {candA.fullName.split(' ')[0]}
                </h2>
                <p className="text-xs text-charcoal-600">
                  Tailored to your questionnaire answers. Click any prompt to send it directly in chat!
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  ...reportA.discussionPrompts,
                  `Since you prefer "${candA.quizAnswers.q20 || 'equal splits'}" for kitchen expenses, how do you like managing Swiggy Instamart / grocery orders?`,
                  `What does your typical weeknight look like around ${candA.quizAnswers.q33 || '11 PM'}?`,
                ]
                  .slice(0, 4)
                  .map((q) => (
                    <div
                      key={q}
                      className="rounded-2xl border border-cream-200 bg-cream-50/70 p-3.5 text-xs text-charcoal-800 flex items-center justify-between gap-3"
                    >
                      <span>“{q}”</span>
                      <button
                        type="button"
                        onClick={() => onSendIcebreakerToChat(candA.id, q)}
                        className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-charcoal-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-lavender-600 transition"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        Send
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-2xl bg-cream-100 p-3 text-[11px] text-charcoal-600 flex items-start gap-2">
              <Info className="h-4 w-4 text-lavender-600 shrink-0 mt-0.5" />
              <span>
                Tip: Asking about guest notice and dishwashing expectations before signing a lease prevents 80% of
                first-month roommate friction.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION E: ROOMMATE DECISION ASSISTANT (SIDE-BY-SIDE COMPARISON) */}
      {comparison && candA && candB && (
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600 flex items-center gap-1.5">
                <Scale className="h-4 w-4" />
                E. Roommate Decision Assistant
              </span>
              <h2 className="text-xl font-extrabold text-charcoal-900">
                Compare Two Potential Roommates Side-by-Side
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <select
                aria-label="First candidate to compare"
                value={selectedCandAId}
                onChange={(e) => setSelectedCandAId(e.target.value)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2"
              >
                {validCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
              <span className="text-charcoal-500">vs.</span>
              <select
                aria-label="Second candidate to compare"
                value={selectedCandBId}
                onChange={(e) => setSelectedCandBId(e.target.value)}
                className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2"
              >
                {validCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-4 space-y-2">
            <p className="text-sm font-extrabold text-charcoal-900">{comparison.verdictTitle}</p>
            <ul className="space-y-1.5 text-xs text-charcoal-700">
              {comparison.comparisonBullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <ArrowRight className="h-3.5 w-3.5 text-lavender-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-charcoal-500 pt-2 border-t border-lavender-200/70">
              {comparison.disclaimer}
            </p>
          </div>
        </div>
      )}

      {/* SECTION C & D: CONFLICT PREVENTION PLAYBOOK + PROFILE BIO IMPROVER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4" />
              C. Conflict Prevention Playbook
            </span>
            <h2 className="text-xl font-extrabold text-charcoal-900">
              Ready-to-Use Scripts for Common Roommate Situations
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONFLICT_PLAYBOOK.map((item) => (
              <div key={item.topic} className="rounded-2xl border border-cream-200 bg-cream-50/60 p-4 space-y-1.5">
                <p className="text-xs font-extrabold text-charcoal-900">{item.topic}</p>
                <p className="text-[11px] font-bold text-lavender-700">{item.rule}</p>
                <p className="text-xs text-charcoal-600 italic leading-relaxed">{item.script}</p>
              </div>
            ))}
          </div>
        </div>

        {/* D. AI PROFILE BIO BUILDER */}
        <div className="lg:col-span-5 rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600 flex items-center gap-1.5">
              <Wand2 className="h-4 w-4" />
              D. AI Profile Bio Improver
            </span>
            <h2 className="text-xl font-extrabold text-charcoal-900">
              Craft an Honest, Attractive Roommate Bio
            </h2>
            <p className="text-xs text-charcoal-600">
              Generated directly from your 55 questionnaire answers, chronotype, budget, and Sunday ritual.
            </p>

            <textarea
              rows={5}
              value={generatedBio}
              onChange={(e) => setGeneratedBio(e.target.value)}
              className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 p-3.5 text-xs text-charcoal-900 leading-relaxed focus:border-lavender-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            {bioAppliedNotice && (
              <p className="text-xs font-bold text-emerald-700">
                ✓ Updated your public Roomie profile bio!
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGeneratedBio(generateRoomieAIBio(currentUser))}
                className="rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-xs font-bold text-charcoal-800 hover:bg-cream-100"
              >
                Regenerate from Quiz
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBio(generatedBio);
                  setBioAppliedNotice(true);
                  setTimeout(() => setBioAppliedNotice(false), 2500);
                }}
                className="flex-1 rounded-2xl bg-lavender-600 py-2.5 text-xs font-bold text-white hover:bg-lavender-700 transition"
              >
                Apply to My Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
