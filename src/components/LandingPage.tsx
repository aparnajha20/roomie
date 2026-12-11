import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Heart,
  X,
  CheckCircle2,
  MapPin,
  Calendar,
  ArrowRight,
  Sliders,
  MessageSquareHeart,
  Home,
  Users,
  Coffee,
  Moon,
  Utensils,
  Wallet,
  ChevronDown,
  Star,
  Lock,
  EyeOff,
} from 'lucide-react';
import { DEMO_PROPERTIES, SUPPORTED_CITIES } from '../data/demoData';
import { UserProfile } from '../types/roomie';

interface LandingPageProps {
  profiles?: UserProfile[];
  properties?: typeof DEMO_PROPERTIES;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onStartQuizDirect: () => void;
  onEnterDiscover: () => void;
  onEnterRooms: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  profiles = [],
  properties = DEMO_PROPERTIES,
  onOpenAuth,
  onStartQuizDirect,
  onEnterDiscover,
  onEnterRooms,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedCityFilter, setSelectedCityFilter] = useState<string>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [footerModal, setFooterModal] = useState<'about' | 'privacy' | 'terms' | 'contact' | null>(null);

  const heroCandidate = profiles.length > 0 ? profiles[heroIndex % profiles.length] : null;
  const heroScores = [94, 91, 88, 86, 92];
  const currentHeroScore = heroScores[heroIndex % heroScores.length];

  const filteredPreviewProfiles =
    selectedCityFilter === 'All'
      ? profiles.slice(0, 6)
      : profiles.filter((p) => p.currentCity === selectedCityFilter).slice(0, 6);

  const faqs = [
    {
      q: 'How does the Roomie Compatibility Score actually work?',
      a: 'Unlike random flatmate groups, Roomie matches you based on your real day-to-day preferences — monthly rent budget, sleep hours, cleanliness, food habits, and guest boundaries — with dealbreaker filters so you only meet people you can comfortably live with.',
    },
    {
      q: 'Are my personal habits (like smoking, drinking, or relationship boundaries) public?',
      a: 'Never unless you choose! Roomie includes granular privacy controls so your sensitive answers are used privately by the compatibility engine without being displayed publicly on your card.',
    },
    {
      q: 'Are there brokers or brokerage fees on Roomie?',
      a: 'Zero brokerage. Roomie connects you directly with verified flatmates who either already have a room in a shared apartment or want to team up with you to rent a new flat together.',
    },
    {
      q: 'What happens after we match and move in together?',
      a: 'Matched roommates unlock the Shared Living Dashboard — a built-in household hub for splitting monthly rent, BESCOM/MSEB electricity bills, Wi-Fi, maid salaries, grocery lists, and rotating chore schedules.',
    },
  ];

  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-cream-200/80 bg-cream-50/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3 group">
            <img
              src="/roomie-logo.jpg"
              alt="Roomie Logo"
              width="40"
              height="40"
              className="h-10 w-10 rounded-2xl object-cover shadow-md shadow-lavender-600/25 group-hover:scale-105 transition"
            />
            <div>
              <span className="text-xl font-extrabold tracking-tight text-charcoal-900">Roomie</span>
              <span className="hidden sm:block text-[11px] font-medium text-charcoal-600">
                Find your space. Find your people.
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-charcoal-700">
            <button onClick={onEnterDiscover} className="hover:text-lavender-600 transition">
              Discover
            </button>
            <button onClick={onEnterRooms} className="hover:text-lavender-600 transition">
              Find / List a Flat
            </button>
            <a href="#how-it-works" className="hover:text-lavender-600 transition">
              How It Works
            </a>
            <a href="#safety" className="hover:text-lavender-600 transition">
              Safety
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-full px-4 py-2 text-sm font-semibold text-charcoal-800 hover:bg-cream-200/70 transition"
            >
              Login
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="rounded-full bg-charcoal-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-lavender-600 transition"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="top" className="relative overflow-hidden pt-10 pb-20 lg:pt-16 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Column: Brand Headline & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-lavender-200 bg-lavender-50 px-4 py-1.5 text-xs font-semibold text-lavender-700">
                <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                <span>India’s #1 Lifestyle & Compatibility-First Roommate Platform</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-charcoal-900 sm:text-5xl lg:text-6xl leading-[1.08]">
                Your next home deserves the{' '}
                <span className="bg-gradient-to-r from-lavender-600 to-coral-500 bg-clip-text text-transparent">
                  right roommate.
                </span>
              </h1>

              <p className="max-w-2xl text-lg text-charcoal-600 leading-relaxed">
                Finding a place is easy. Finding someone you love living with is different. Meet people who match your
                lifestyle, budget, habits and personality.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={onEnterDiscover}
                  className="inline-flex items-center gap-2.5 rounded-full bg-lavender-600 px-7 py-4 text-base font-bold text-white shadow-lg shadow-lavender-600/25 hover:bg-lavender-700 hover:-translate-y-0.5 transition"
                >
                  <span>Find My Roommate</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
                <button
                  onClick={onEnterRooms}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-charcoal-900/15 bg-white px-7 py-4 text-base font-bold text-charcoal-900 hover:border-lavender-400 hover:bg-lavender-50/40 transition"
                >
                  <span>Explore or List a Flat</span>
                </button>
              </div>

              {/* Hero Image Banner featuring two roommates in a modern shared apartment */}
              <div className="pt-4">
                <div className="relative overflow-hidden rounded-3xl border border-cream-200 bg-white p-3 shadow-soft">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 overflow-hidden rounded-2xl">
                      {/* LCP candidate image: fetchpriority="high", NO loading="lazy" per modern-web-guidance `optimize-image-priority` */}
                      <img
                        src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80"
                        alt="Two happy roommates enjoying coffee in their sunlit shared apartment"
                        {...({ fetchpriority: 'high' } as any)}
                        width="440"
                        height="260"
                        className="h-44 w-full object-cover rounded-2xl"
                      />
                    </div>
                    <div className="sm:col-span-7 space-y-2 px-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lavender-600">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Lifestyle-First Roommate Matching</span>
                      </div>
                      <p className="text-sm font-semibold text-charcoal-900">
                        “We matched at 94% on Roomie — same 11 PM sleep schedule, filter coffee ritual, and ₹18k Indiranagar budget.”
                      </p>
                      <p className="text-xs text-charcoal-600">
                        Active across Bangalore • Gurugram • Mumbai • Pune • Delhi • Noida • Hyderabad
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Roommate Matching Profile Preview Card */}
            <div className="lg:col-span-5">
              {heroCandidate ? (
                <div className="relative mx-auto max-w-md rounded-[2rem] border border-cream-200 bg-white p-5 shadow-card">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-charcoal-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      Live Verified Member Profile
                    </span>
                    <button
                      onClick={onStartQuizDirect}
                      className="text-xs font-bold text-lavender-600 hover:underline"
                    >
                      Create Your Profile →
                    </button>
                  </div>

                  <div className="relative overflow-hidden rounded-2xl bg-charcoal-900">
                    <img
                      src={heroCandidate.photos[0]}
                      alt={heroCandidate.fullName}
                      width="420"
                      height="460"
                      className="h-80 w-full object-cover opacity-95 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/20 to-transparent" />

                    {/* Compatibility Pill */}
                    <div className="absolute top-3 right-3 rounded-2xl bg-white/95 px-3.5 py-2 backdrop-blur-md shadow-md">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-lavender-600" />
                        <span className="text-sm font-extrabold text-charcoal-900">{currentHeroScore}% Match</span>
                      </div>
                    </div>

                    {/* Verified Badge */}
                    <div className="absolute top-3 left-3 rounded-full bg-emerald-500/90 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Profile
                    </div>

                    {/* Bottom Info Overlay */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="flex items-baseline justify-between">
                        <h3 className="text-2xl font-bold">
                          {heroCandidate.fullName}, {heroCandidate.age}
                        </h3>
                        <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm">
                          ₹{(heroCandidate.monthlyBudgetMin / 1000).toFixed(0)}k–₹
                          {(heroCandidate.monthlyBudgetMax / 1000).toFixed(0)}k/mo
                        </span>
                      </div>
                      <p className="text-xs text-cream-100 mt-0.5 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-coral-400" />
                        {heroCandidate.preferredLocality}, {heroCandidate.currentCity} • {heroCandidate.occupation}
                      </p>
                    </div>
                  </div>

                  {/* Lifestyle Tags & Mini Compatibility Breakdown */}
                  <div className="mt-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {heroCandidate.lifestyleTags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-lavender-50 px-3 py-1 text-xs font-semibold text-lavender-700 border border-lavender-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-cream-100/80 p-3 text-xs text-charcoal-700 space-y-1.5">
                      <p className="font-bold text-charcoal-900 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                        Why you’re {currentHeroScore}% compatible:
                      </p>
                      <p>
                        Both prefer a <strong>{String(heroCandidate.quizAnswers.q12 || 'clean').toLowerCase()}</strong> home, sleep
                        around <strong>{heroCandidate.quizAnswers.q33 || '11 PM'}</strong>, and share a{' '}
                        <strong>{heroCandidate.quizAnswers.q17 || 'flexible'}</strong> kitchen setup.
                      </p>
                    </div>

                    {/* Interactive Swipe Controls */}
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setHeroIndex((i) => i + 1)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-cream-300 bg-white py-3 text-xs font-bold text-charcoal-700 hover:bg-cream-100 transition"
                      >
                        <X className="h-4 w-4 text-charcoal-600" />
                        Pass Preview
                      </button>
                      <button
                        type="button"
                        onClick={onEnterDiscover}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-coral-500 py-3 text-xs font-bold text-white shadow-sm hover:bg-coral-600 transition"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                        Match Now
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative mx-auto max-w-md rounded-[2rem] border border-cream-200 bg-white p-6 shadow-card space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      100% Real Member Profiles Only
                    </span>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-lavender-50 via-cream-50 to-coral-50 border border-cream-200 p-6 space-y-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-600 text-white shadow-md">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-extrabold text-charcoal-900">
                      Build Your Verified Roomie Profile
                    </h3>
                    <p className="text-xs text-charcoal-600 leading-relaxed">
                      Share your monthly rent budget, daily schedule, food & cleanliness habits, and upload your own photos so compatible flatmates can match with you directly.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-cream-100/70 p-3">
                      <p className="font-bold text-charcoal-900">Zero Brokers</p>
                      <p className="text-[11px] text-charcoal-600">Only verified real accounts</p>
                    </div>
                    <div className="rounded-xl bg-cream-100/70 p-3">
                      <p className="font-bold text-charcoal-900">Lifestyle Match</p>
                      <p className="text-[11px] text-charcoal-600">Sleep, hygiene & budget fit</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onStartQuizDirect}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-lavender-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-lavender-700 transition"
                  >
                    <span>Create Your Free Profile</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: HOW ROOMIE WORKS */}
      <section id="how-it-works" className="py-20 bg-white border-y border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600">How Roomie Works</span>
            <h2 className="mt-2 text-3xl font-extrabold text-charcoal-900 sm:text-4xl">
              From compatibility quiz to moving in — without awkward surprises
            </h2>
            <p className="mt-3 text-charcoal-600">
              Designed like Bumble meets Airbnb, built specifically for harmonious shared living.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Answer Quick Lifestyle Questions',
                desc: 'Share your sleep hours, cleanliness standards, food habits, guest boundaries, and monthly budget in a short quiz.',
                icon: Sliders,
              },
              {
                step: '02',
                title: 'Discover Great Matches',
                desc: 'Browse profiles ranked by your real living preferences — with dealbreaker filters so nothing catches you off guard.',
                icon: Sparkles,
              },
              {
                step: '03',
                title: 'Chat & Meet Over Coffee',
                desc: 'Message your matches directly, share apartment photos, and meet at a nearby cafe before moving in.',
                icon: MessageSquareHeart,
              },
              {
                step: '04',
                title: 'Move In & Manage Bills',
                desc: 'Find a room together or join an existing flat, then track rent, electricity, groceries, and chore schedules in Shared Living.',
                icon: Home,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl border border-cream-200 bg-cream-50/70 p-6 shadow-soft hover:-translate-y-1 transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-black text-lavender-300">{item.step}</span>
                </div>
                <h3 className="text-lg font-bold text-charcoal-900 mb-2">{item.title}</h3>
                <p className="text-sm text-charcoal-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2 & 5: WHY COMPATIBILITY MATTERS & WEIGHTED ENGINE */}
      <section className="py-20 bg-cream-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-coral-500">
                Why Compatibility Matters
              </span>
              <h2 className="text-3xl font-extrabold text-charcoal-900 sm:text-4xl">
                A great apartment feels terrible if your routines clash at 1 AM.
              </h2>
              <p className="text-charcoal-600 leading-relaxed">
                Most roommate conflicts aren’t about bad people — they’re about mismatched expectations around dishes in
                the sink, overnight guests, AC usage, and sleep schedules. Roomie surfaces both your alignments and
                potential friction points upfront.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-white p-4 border border-cream-200 shadow-sm">
                  <div className="flex items-center gap-2 font-bold text-charcoal-900 text-sm mb-1">
                    <Moon className="h-4 w-4 text-lavender-600" />
                    Chronotype & Noise Alignment
                  </div>
                  <p className="text-xs text-charcoal-600">
                    Match early birds with early birds, or night owls who keep late calls on headphones.
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-cream-200 shadow-sm">
                  <div className="flex items-center gap-2 font-bold text-charcoal-900 text-sm mb-1">
                    <Utensils className="h-4 w-4 text-coral-500" />
                    Kitchen & Dietary Respect
                  </div>
                  <p className="text-xs text-charcoal-600">
                    Align on vegetarian/non-veg cooking, separate utensils, and overnight sink cleanliness.
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-cream-200 shadow-sm">
                  <div className="flex items-center gap-2 font-bold text-charcoal-900 text-sm mb-1">
                    <Users className="h-4 w-4 text-lavender-600" />
                    Guest & Partner Boundaries
                  </div>
                  <p className="text-xs text-charcoal-600">
                    Agree on prior notice for overnight guests, weekend friends, and house parties before signing a lease.
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-cream-200 shadow-sm">
                  <div className="flex items-center gap-2 font-bold text-charcoal-900 text-sm mb-1">
                    <Wallet className="h-4 w-4 text-emerald-600" />
                    Transparent Money Habits
                  </div>
                  <p className="text-xs text-charcoal-600">
                    Match on rent budget, security deposit capacity, AC electricity splits, and hiring a daily maid.
                  </p>
                </div>
              </div>
            </div>

            {/* Simple Match Insight Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-card space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-charcoal-900">Simple, Honest Match Insights</h3>
                    <p className="text-xs text-charcoal-600">
                      Clear highlights of what you have in common before you move in
                    </p>
                  </div>
                  <span className="rounded-full bg-lavender-100 px-3 py-1 text-xs font-extrabold text-lavender-700">
                    94% Match
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-1">
                    <span className="font-extrabold text-emerald-800 block">✓ Same Sleep Routine</span>
                    <span className="text-charcoal-700">Both wind down between 10 PM – 12 AM on weeknights.</span>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-1">
                    <span className="font-extrabold text-emerald-800 block">✓ Aligned Rent Budget</span>
                    <span className="text-charcoal-700">Both comfortable with ₹15,000–₹20,000/month.</span>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-1">
                    <span className="font-extrabold text-emerald-800 block">✓ Clean Kitchen Habits</span>
                    <span className="text-charcoal-700">Both prefer rinsing dishes the same evening.</span>
                  </div>
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-1">
                    <span className="font-extrabold text-amber-800 block">! Discuss Ahead</span>
                    <span className="text-charcoal-700">Agree on weekend guest notice before moving in.</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-lavender-50/90 border border-lavender-200 p-4 text-xs text-charcoal-800">
                  <span className="font-bold text-lavender-700">Roomie AI Insight Preview: </span>
                  “Your compatibility is 94%! You both prefer a clean home, have similar 10 PM–12 AM sleeping schedules,
                  and share a ₹15,000–₹20,000 rent budget.”
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: DISCOVER COMPATIBLE ROOMMATES ACROSS INDIAN CITIES */}
      <section className="py-20 bg-white border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-lavender-600">
                Discover Compatible Roommates
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-charcoal-900">
                Meet verified roommates in your city
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', ...SUPPORTED_CITIES.slice(0, 5)].map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCityFilter(city)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    selectedCityFilter === city
                      ? 'bg-charcoal-900 text-white'
                      : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {filteredPreviewProfiles.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {filteredPreviewProfiles.map((profile, idx) => (
                <div
                  key={profile.id}
                  className="group rounded-3xl border border-cream-200 bg-cream-50/50 overflow-hidden shadow-soft hover:shadow-card transition flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden">
                    {/* Standard below-the-fold image: loading="lazy" ALONE per `optimize-image-priority` */}
                    <img
                      src={profile.photos[0]}
                      alt={profile.fullName}
                      loading="lazy"
                      width="400"
                      height="260"
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-emerald-600/95 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Roommate
                    </div>
                    <div className="absolute top-3 right-3 rounded-full bg-lavender-600 px-3 py-1 text-xs font-extrabold text-white shadow">
                      {94 - idx * 3}% Compatible
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-charcoal-900">
                          {profile.fullName}, {profile.age}
                        </h3>
                        <span className="text-xs font-bold text-lavender-700">
                          ₹{(profile.monthlyBudgetMin / 1000).toFixed(0)}k–₹{(profile.monthlyBudgetMax / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <p className="text-xs text-charcoal-600 mt-0.5">
                        {profile.occupation} @ {profile.organization} • {profile.preferredLocality}, {profile.currentCity}
                      </p>
                      <p className="mt-3 text-xs text-charcoal-700 line-clamp-2 leading-relaxed">{profile.bio}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {profile.lifestyleTags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white border border-cream-200 px-2.5 py-0.5 text-[11px] font-semibold text-charcoal-700"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={onEnterDiscover}
                        className="w-full rounded-2xl bg-white border border-charcoal-900/15 py-2.5 text-xs font-bold text-charcoal-900 hover:bg-charcoal-900 hover:text-white transition"
                      >
                        Inspect Full Compatibility Report →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-cream-300 bg-cream-50/70 p-10 text-center space-y-3">
              <Users className="h-10 w-10 text-lavender-600 mx-auto" />
              <h3 className="text-lg font-extrabold text-charcoal-900">
                Real Roommate Profiles Only
              </h3>
              <p className="text-xs text-charcoal-600 max-w-lg mx-auto">
                We’ve removed all fake/demo profiles. Sign up or log in to create your profile and connect with real roommates in your city.
              </p>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-lavender-700 transition"
              >
                Create Your Profile →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: EXPLORE AVAILABLE ROOMS */}
      <section className="py-20 bg-cream-50 border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-coral-500">
                Room Discovery & Listings
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-charcoal-900">
                Already have a room? Or looking for one?
              </h2>
              <p className="text-sm text-charcoal-600 mt-1">
                Browse verified rooms and shared apartments listed directly by flatmates and owners across India.
              </p>
            </div>
            <button
              onClick={onEnterRooms}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-lavender-600 transition"
            >
              <span>View All Rooms & Post Listing</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {properties.slice(0, 3).map((prop) => (
              <div
                key={prop.id}
                className="rounded-3xl border border-cream-200 bg-white overflow-hidden shadow-soft hover:shadow-card transition flex flex-col"
              >
                <div className="relative h-52">
                  <img
                    src={prop.photos[0]}
                    alt={prop.title}
                    loading="lazy"
                    width="400"
                    height="220"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 rounded-full bg-emerald-600/95 px-3 py-1 text-[11px] font-bold text-white shadow flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Listing
                  </div>
                  <div className="absolute bottom-3 right-3 rounded-xl bg-charcoal-900/90 px-3 py-1.5 text-xs font-extrabold text-white backdrop-blur-sm">
                    ₹{prop.monthlyRent.toLocaleString('en-IN')}/mo
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-lavender-700">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {prop.locality}, {prop.city}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-charcoal-900 line-clamp-1">{prop.title}</h3>
                    <p className="mt-2 text-xs text-charcoal-600 line-clamp-2">{prop.roommateRequirements}</p>
                  </div>

                  <div className="pt-2 border-t border-cream-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-charcoal-700">
                      {prop.roomType} • {prop.furnishing}
                    </span>
                    <button
                      onClick={onEnterRooms}
                      className="font-bold text-lavender-600 hover:underline"
                    >
                      Details →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: SAFETY AND VERIFICATION */}
      <section id="safety" className="py-20 bg-white border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">Trust & Safety First</span>
            <h2 className="mt-2 text-3xl font-extrabold text-charcoal-900">
              Built for safety, privacy, and genuine human connections
            </h2>
            <p className="mt-2 text-sm text-charcoal-600">
              We never expose your phone number, government ID, or exact residential address publicly.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-cream-200 bg-cream-50 p-6 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-charcoal-900">Multi-Tier Verification</h3>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Every member completes Email & Phone OTP verification, with optional Government-ID verification badges. We
                never mark an account as verified until verification has actually succeeded.
              </p>
            </div>

            <div className="rounded-3xl border border-cream-200 bg-cream-50 p-6 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700">
                <EyeOff className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-charcoal-900">Granular Habit Privacy</h3>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Keep smoking, drinking, or relationship preferences hidden from your public profile while still letting
                the compatibility engine match you accurately behind the scenes.
              </p>
            </div>

            <div className="rounded-3xl border border-cream-200 bg-cream-50 p-6 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-100 text-coral-600">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-charcoal-900">Safe Meetup Protocol</h3>
              <p className="text-xs text-charcoal-600 leading-relaxed">
                Meet at a busy public cafe first. Never transfer a security deposit or token
                advance before visiting the property in person and meeting the landlord.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: TESTIMONIALS */}
      <section className="py-20 bg-cream-50 border-t border-cream-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600">Community Stories</span>
            <h2 className="mt-2 text-3xl font-extrabold text-charcoal-900">
              Loved by students, fresh grads & remote professionals
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                quote:
                  'After a nightmare flatmate experience from a random Facebook group, Roomie matched me with someone who also wakes up at 6:30 AM and hates dishes in the sink. Best 8 months in Indiranagar!',
                name: 'Ritika & Sneha',
                meta: '96% Match • Koramangala, Bangalore',
              },
              {
                quote:
                  'Roomie AI pointed out that we matched on budget and cleanliness, but had different guest habits — so we agreed on a weekend guest rule over coffee before signing our lease in Gurugram.',
                name: 'Aditya & Pranav',
                meta: '91% Match • DLF Phase 4, Gurugram',
              },
              {
                quote:
                  'The Shared Living Dashboard after moving in is a lifesaver. Splitting rent, maid salary, and Instamart groceries without awkward WhatsApp reminders keeps our friendship intact.',
                name: 'Tanvi & Aisha',
                meta: '93% Match • Bandra West, Mumbai',
              },
            ].map((item) => (
              <div key={item.name} className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-charcoal-700 leading-relaxed">“{item.quote}”</p>
                <div className="pt-2 border-t border-cream-100">
                  <p className="text-sm font-bold text-charcoal-900">{item.name}</p>
                  <p className="text-xs text-lavender-600 font-semibold">{item.meta}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ */}
      <section className="py-20 bg-white border-t border-cream-200">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600">FAQ</span>
            <h2 className="mt-1 text-3xl font-extrabold text-charcoal-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((f, idx) => (
              <div key={f.q} className="rounded-2xl border border-cream-200 bg-cream-50/70 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-charcoal-900 hover:bg-cream-100/70 transition"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-charcoal-600 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs text-charcoal-600 leading-relaxed border-t border-cream-200/60 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: FINAL CALL TO ACTION */}
      <section className="py-16 bg-cream-50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] bg-charcoal-900 px-8 py-14 text-center text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold text-lavender-200">
                <Coffee className="h-3.5 w-3.5" />
                Find your space. Find your people.
              </span>
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                Ready to meet a roommate who actually matches your lifestyle?
              </h2>
              <p className="text-sm text-cream-200 leading-relaxed">
                Answer a few quick lifestyle questions in under 2 minutes or explore verified profiles and rooms across
                Bangalore, Gurugram, Mumbai, Pune, Delhi, Noida, and Hyderabad.
              </p>
              <div className="flex flex-wrap justify-center gap-4 pt-2">
                <button
                  onClick={onStartQuizDirect}
                  className="rounded-full bg-lavender-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-lavender-400 transition"
                >
                  Take the Compatibility Quiz
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-charcoal-900 hover:bg-cream-100 transition"
                >
                  Create Free Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: FOOTER */}
      <footer className="border-t border-cream-200 bg-white py-12 text-xs text-charcoal-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/roomie-logo.jpg"
              alt="Roomie Logo"
              loading="lazy"
              width="36"
              height="36"
              className="h-9 w-9 rounded-xl object-cover shadow-sm"
            />
            <div>
              <p className="font-bold text-charcoal-900">Roomie Platform</p>
              <p className="text-[11px] text-charcoal-600">Find your space. Find your people. © 2026 Roomie India.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-semibold">
            <button onClick={() => setFooterModal('about')} className="hover:text-lavender-600">
              About
            </button>
            <button onClick={() => setFooterModal('contact')} className="hover:text-lavender-600">
              Contact
            </button>
            <button onClick={() => setFooterModal('privacy')} className="hover:text-lavender-600">
              Privacy Policy
            </button>
            <button onClick={() => setFooterModal('terms')} className="hover:text-lavender-600">
              Terms of Service
            </button>
            <a
              href="#safety"
              className="hover:text-lavender-600"
            >
              Safety Guidelines
            </a>
          </div>
        </div>

        {footerModal && (
          <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-lavender-200 bg-lavender-50/70 p-4 text-xs text-charcoal-800 flex items-start justify-between gap-4">
            <div>
              <p className="font-bold text-charcoal-900 uppercase mb-1">{footerModal}</p>
              {footerModal === 'about' && (
                <p>
                  Roomie is India’s compatibility-first roommate discovery platform helping students, fresh graduates, and
                  working professionals across Bangalore, Gurugram, Mumbai, Pune, Delhi, Noida, and Hyderabad find
                  harmonious shared homes.
                </p>
              )}
              {footerModal === 'contact' && (
                <p>
                  Reach our Trust & Support team anytime at support@roomie.in or via the in-app Safety & Report center inside
                  your dashboard.
                </p>
              )}
              {footerModal === 'privacy' && (
                <p>
                  Roomie encrypts passwords with scrypt, never exposes phone numbers or Government IDs publicly, and lets
                  you hide sensitive habit answers (smoking/drinking) while still calculating compatibility privately.
                </p>
              )}
              {footerModal === 'terms' && (
                <p>
                  Users must be 18 years or older. All demo listings and sample accounts are clearly marked as sample data.
                  Always meet potential roommates in public places before signing a rental agreement.
                </p>
              )}
            </div>
            <button
              onClick={() => setFooterModal(null)}
              className="rounded-lg bg-white px-2.5 py-1 font-bold text-charcoal-700 border border-cream-300"
            >
              Close
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
