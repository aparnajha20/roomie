import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Lock,
  Layers,
  Play,
  SkipForward,
  Check,
} from 'lucide-react';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS, QuizQuestion } from '../data/quizQuestions';
import { PrivacySettings, QuizAnswers } from '../types/roomie';

interface PersonalityQuizViewProps {
  answers: QuizAnswers;
  privacy: PrivacySettings;
  onUpdateAnswer: (questionId: string, value: string | string[]) => void;
  onUpdatePrivacy: (updated: Partial<PrivacySettings>) => void;
  onFinishQuiz: () => void;
}

export const PersonalityQuizView: React.FC<PersonalityQuizViewProps> = ({
  answers,
  privacy,
  onUpdateAnswer,
  onUpdatePrivacy,
  onFinishQuiz,
}) => {
  const [viewMode, setViewMode] = useState<'conversational' | 'all'>('conversational');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  const totalQuestions = QUIZ_QUESTIONS.length;
  const answeredCount = QUIZ_QUESTIONS.filter((q) => {
    const val = answers[q.id];
    if (Array.isArray(val)) return val.length > 0;
    return Boolean(val && String(val).trim().length > 0);
  }).length;
  const completionPct = Math.round((answeredCount / totalQuestions) * 100);

  const currentQuestion: QuizQuestion = QUIZ_QUESTIONS[currentIndex] || QUIZ_QUESTIONS[0];
  const currentCategory =
    QUIZ_CATEGORIES.find((c) => c.id === currentQuestion.categoryId) || QUIZ_CATEGORIES[0];

  const handleSingleSelect = (qId: string, option: string, autoAdvance = false) => {
    onUpdateAnswer(qId, option);
    if (autoAdvance && currentIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1));
      }, 160);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Progress Bar */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-lavender-50 px-3 py-1 text-xs font-bold text-lavender-700 border border-lavender-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quick 8-Question Essential Roommate Check (Under 45 Seconds)</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-charcoal-900">
              Only the Essentials That Actually Matter
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
              No life story required — just your budget, sleep schedule, cleanliness, food, and guest boundaries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-2xl bg-cream-100 p-1 flex text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode('conversational')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition ${
                  viewMode === 'conversational'
                    ? 'bg-white text-charcoal-900 shadow-sm'
                    : 'text-charcoal-600'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                One-by-One
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition ${
                  viewMode === 'all'
                    ? 'bg-white text-charcoal-900 shadow-sm'
                    : 'text-charcoal-600'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                View All 8 at Once
              </button>
            </div>

            <button
              type="button"
              onClick={onFinishQuiz}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-lavender-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-lavender-700 transition"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Skip Straight to Matches →
            </button>
          </div>
        </div>

        {/* Overall Completion Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-charcoal-700">
              Answered {answeredCount} of {totalQuestions} essential questions ({completionPct}%)
            </span>
            <span className="text-lavender-700">{currentCategory.title}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-cream-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lavender-600 to-coral-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {savedNotice && (
          <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>Saved! Compatibility scores updated.</span>
          </div>
        )}
      </div>

      {/* MODE 1: FAST 8-QUESTION CARD */}
      {viewMode === 'conversational' ? (
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-cream-200 bg-white p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                {currentCategory.title}
              </span>
              <p className="text-xs text-charcoal-600">{currentCategory.subtitle}</p>
            </div>
            <span className="shrink-0 rounded-full bg-cream-100 px-3 py-1 text-xs font-extrabold text-charcoal-800">
              {currentQuestion.number} of {totalQuestions}
            </span>
          </div>

          {/* Step Dots */}
          <div className="flex gap-1.5">
            {QUIZ_QUESTIONS.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to question ${idx + 1}`}
                className={`h-2 flex-1 rounded-full transition ${
                  idx === currentIndex
                    ? 'bg-lavender-600'
                    : answers[q.id]
                    ? 'bg-lavender-200'
                    : 'bg-cream-200'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-charcoal-900 leading-snug">
              {currentQuestion.question}
            </h2>
            {currentQuestion.isSensitive && (
              <div className="rounded-2xl bg-lavender-50/70 border border-lavender-200 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-charcoal-700">
                  <Lock className="h-4 w-4 text-lavender-600 shrink-0" />
                  <span>
                    <strong>Privacy:</strong> Keep smoking/drinking hidden on my public card (still used privately for matching).
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={privacy.hideSmokingDrinking}
                  onChange={(e) => onUpdatePrivacy({ hideSmokingDrinking: e.target.checked })}
                  className="h-4 w-4 accent-lavender-600 rounded"
                />
              </div>
            )}
          </div>

          {currentQuestion.options && (
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt) => {
                const selected = answers[currentQuestion.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSingleSelect(currentQuestion.id, opt, true)}
                    className={`w-full rounded-2xl border-2 px-5 py-4 text-left text-sm font-bold transition flex items-center justify-between ${
                      selected
                        ? 'border-lavender-600 bg-lavender-50/90 text-lavender-900 shadow-sm'
                        : 'border-cream-200 bg-cream-50/50 text-charcoal-800 hover:border-lavender-300 hover:bg-white'
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-lavender-600 bg-lavender-600 text-white'
                          : 'border-cream-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-cream-200">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-4 py-2.5 text-xs font-bold text-charcoal-700 hover:bg-cream-100 disabled:opacity-40 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-lavender-600 transition"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinishQuiz}
                className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-lavender-700 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>Done — See My Compatible Roommates</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* MODE 2: ALL 8 REQUIRED QUESTIONS ON ONE COMPACT SCREEN */
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {QUIZ_QUESTIONS.map((q) => (
              <div key={q.id} className="rounded-2xl border border-cream-200 bg-cream-50/50 p-4 space-y-3">
                <h3 className="text-sm font-bold text-charcoal-900">
                  <span className="text-lavender-600 mr-1.5">{q.number}.</span>
                  {q.question}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {q.options?.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          handleSingleSelect(q.id, opt, false);
                          setSavedNotice(true);
                          setTimeout(() => setSavedNotice(false), 1500);
                        }}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition border ${
                          selected
                            ? 'bg-lavender-600 text-white border-lavender-600 shadow-sm'
                            : 'bg-white text-charcoal-700 border-cream-300 hover:border-lavender-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onFinishQuiz}
              className="rounded-full bg-lavender-600 px-6 py-3 text-xs font-bold text-white hover:bg-lavender-700 transition"
            >
              Save & View Compatible Roommates →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
