import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Lock,
  Layers,
  Play,
  Save,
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
  const [viewMode, setViewMode] = useState<'conversational' | 'category'>('conversational');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeCategoryId, setActiveCategoryId] = useState(1);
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
      }, 180);
    }
  };

  const handleMultiToggle = (qId: string, option: string) => {
    const current = Array.isArray(answers[qId]) ? (answers[qId] as string[]) : [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    onUpdateAnswer(qId, next);
  };

  const triggerSaveToast = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Progress Bar */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-lavender-50 px-3 py-1 text-xs font-bold text-lavender-700 border border-lavender-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>55-Question Roommate Compatibility Engine</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-charcoal-900">
              Lifestyle & Personality Questionnaire
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
              Every answer updates your live compatibility score across all roommates in real time.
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
                Step-by-Step Card
              </button>
              <button
                type="button"
                onClick={() => setViewMode('category')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition ${
                  viewMode === 'category'
                    ? 'bg-white text-charcoal-900 shadow-sm'
                    : 'text-charcoal-600'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                All 10 Categories
              </button>
            </div>

            <button
              type="button"
              onClick={triggerSaveToast}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-cream-300 bg-white px-4 py-2.5 text-xs font-bold text-charcoal-800 hover:bg-cream-100 transition"
            >
              <Save className="h-3.5 w-3.5 text-lavender-600" />
              Save Progress
            </button>
          </div>
        </div>

        {/* Overall Completion Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-charcoal-700">
              Answered {answeredCount} of {totalQuestions} questions ({completionPct}%)
            </span>
            <span className="text-lavender-700">
              Category {viewMode === 'conversational' ? currentCategory.id : activeCategoryId} of 10
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-cream-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lavender-600 to-coral-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {QUIZ_CATEGORIES.map((cat) => {
            const catQuestions = QUIZ_QUESTIONS.filter((q) => q.categoryId === cat.id);
            const catAnswered = catQuestions.filter((q) => Boolean(answers[q.id])).length;
            const isActive =
              viewMode === 'conversational'
                ? currentQuestion.categoryId === cat.id
                : activeCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (viewMode === 'conversational') {
                    const firstIdx = QUIZ_QUESTIONS.findIndex((q) => q.categoryId === cat.id);
                    if (firstIdx >= 0) setCurrentIndex(firstIdx);
                  } else {
                    setActiveCategoryId(cat.id);
                  }
                }}
                className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-bold transition flex items-center gap-2 border ${
                  isActive
                    ? 'bg-charcoal-900 text-white border-charcoal-900'
                    : 'bg-cream-50 text-charcoal-700 border-cream-200 hover:bg-cream-100'
                }`}
              >
                <span>
                  {cat.id}. {cat.badge}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive ? 'bg-white/20 text-white' : 'bg-cream-200 text-charcoal-700'
                  }`}
                >
                  {catAnswered}/{catQuestions.length}
                </span>
              </button>
            );
          })}
        </div>

        {savedNotice && (
          <div className="mt-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>Progress saved! Compatibility scores across all profiles have been updated.</span>
          </div>
        )}
      </div>

      {/* MODE 1: CONVERSATIONAL SINGLE-QUESTION DATING-APP CARD */}
      {viewMode === 'conversational' ? (
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-cream-200 bg-white p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                Category {currentCategory.id}: {currentCategory.title}
              </span>
              <p className="text-xs text-charcoal-600">{currentCategory.subtitle}</p>
            </div>
            <span className="shrink-0 rounded-full bg-cream-100 px-3 py-1 text-xs font-extrabold text-charcoal-800">
              Question {currentQuestion.number} / {totalQuestions}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-charcoal-900 leading-snug">
                {currentQuestion.question}
              </h2>
            </div>
            {currentQuestion.isOptional && (
              <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                Optional Fun Prompt — feel free to skip
              </span>
            )}
            {currentQuestion.isSensitive && (
              <div className="rounded-2xl bg-lavender-50/70 border border-lavender-200 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-charcoal-700">
                  <Lock className="h-4 w-4 text-lavender-600 shrink-0" />
                  <span>
                    <strong>Privacy Control:</strong> Hide my smoking & drinking answers on my public card (still used privately for compatibility).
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

          {/* Options Input Area */}
          {currentQuestion.type === 'single' && currentQuestion.options && (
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

          {currentQuestion.type === 'multi' && currentQuestion.options && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {currentQuestion.options.map((opt) => {
                const currentArr = Array.isArray(answers[currentQuestion.id])
                  ? (answers[currentQuestion.id] as string[])
                  : [];
                const selected = currentArr.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleMultiToggle(currentQuestion.id, opt)}
                    className={`rounded-2xl border-2 px-3.5 py-3 text-xs font-bold transition flex items-center justify-between gap-2 ${
                      selected
                        ? 'border-lavender-600 bg-lavender-50 text-lavender-900'
                        : 'border-cream-200 bg-cream-50/50 text-charcoal-700 hover:border-lavender-300'
                    }`}
                  >
                    <span>{opt}</span>
                    {selected && <Check className="h-3.5 w-3.5 text-lavender-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'text' && (
            <div>
              <textarea
                rows={3}
                value={String(answers[currentQuestion.id] || '')}
                onChange={(e) => onUpdateAnswer(currentQuestion.id, e.target.value)}
                placeholder={currentQuestion.placeholder || 'Write your honest answer...'}
                className="w-full rounded-2xl border-2 border-cream-200 bg-cream-50/50 p-4 text-sm text-charcoal-900 focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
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

            <div className="flex items-center gap-2">
              {currentQuestion.isOptional && currentIndex < totalQuestions - 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-2.5 text-xs font-semibold text-charcoal-600 hover:bg-cream-100"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Skip
                </button>
              )}

              {currentIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-lavender-600 transition"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFinishQuiz}
                  className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-lavender-700 transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Finish & See My Compatible Roommates</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* MODE 2: CATEGORY-BY-CATEGORY FULL OVERVIEW & QUICK EDITOR */
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-6">
          {(() => {
            const cat = QUIZ_CATEGORIES.find((c) => c.id === activeCategoryId) || QUIZ_CATEGORIES[0];
            const catQuestions = QUIZ_QUESTIONS.filter((q) => q.categoryId === cat.id);
            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-cream-200">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-lavender-600">
                      Category {cat.id} of 10
                    </span>
                    <h2 className="text-xl font-extrabold text-charcoal-900">{cat.title}</h2>
                    <p className="text-xs text-charcoal-600">{cat.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onFinishQuiz}
                    className="rounded-full bg-lavender-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-lavender-700 transition self-start"
                  >
                    Apply & View Matches →
                  </button>
                </div>

                <div className="space-y-6">
                  {catQuestions.map((q) => (
                    <div key={q.id} className="rounded-2xl border border-cream-200 bg-cream-50/50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-charcoal-900">
                          <span className="text-lavender-600 mr-1.5">Q{q.number}.</span>
                          {q.question}
                        </h3>
                        {q.isOptional && (
                          <span className="text-[11px] font-semibold text-charcoal-600">Optional</span>
                        )}
                      </div>

                      {q.type === 'single' && q.options && (
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt) => {
                            const selected = answers[q.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleSingleSelect(q.id, opt, false)}
                                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition border ${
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
                      )}

                      {q.type === 'multi' && q.options && (
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt) => {
                            const arr = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                            const selected = arr.includes(opt);
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleMultiToggle(q.id, opt)}
                                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition border ${
                                  selected
                                    ? 'bg-lavender-600 text-white border-lavender-600'
                                    : 'bg-white text-charcoal-700 border-cream-300 hover:border-lavender-400'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === 'text' && (
                        <input
                          type="text"
                          value={String(answers[q.id] || '')}
                          onChange={(e) => onUpdateAnswer(q.id, e.target.value)}
                          placeholder={q.placeholder}
                          className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-cream-200">
                  <button
                    type="button"
                    disabled={activeCategoryId === 1}
                    onClick={() => setActiveCategoryId((c) => Math.max(1, c - 1))}
                    className="rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-charcoal-700 disabled:opacity-40"
                  >
                    ← Previous Category
                  </button>
                  {activeCategoryId < 10 ? (
                    <button
                      type="button"
                      onClick={() => setActiveCategoryId((c) => Math.min(10, c + 1))}
                      className="rounded-full bg-charcoal-900 px-5 py-2 text-xs font-bold text-white"
                    >
                      Next Category →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onFinishQuiz}
                      className="rounded-full bg-lavender-600 px-5 py-2 text-xs font-bold text-white"
                    >
                      Done — Explore Compatible Roommates
                    </button>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
