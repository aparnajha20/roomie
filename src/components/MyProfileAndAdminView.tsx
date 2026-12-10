import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Users,
  Building2,
  Flag,
  BarChart3,
  Save,
  Lock,
  Upload,
  Camera,
  Star,
} from 'lucide-react';
import { PropertyListing, SafetyReport, UserProfile } from '../types/roomie';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { SUPPORTED_CITIES } from '../data/demoData';
import { readMultipleImageFiles } from '../lib/imageUpload';

interface MyProfileViewProps {
  currentUser: UserProfile;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  onOpenQuiz: () => void;
  onDeleteAccount: () => void;
}

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  currentUser,
  onUpdateUser,
  onOpenQuiz,
  onDeleteAccount,
}) => {
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [otpPhoneInput, setOtpPhoneInput] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);

  const handleUploadUserPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = await readMultipleImageFiles(e.target.files);
    if (uploaded.length > 0) {
      onUpdateUser({ photos: [...uploaded, ...currentUser.photos] });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2500);
    }
    e.target.value = '';
  };

  const answeredCount = QUIZ_QUESTIONS.filter((q) => Boolean(currentUser.quizAnswers[q.id])).length;
  const profileCompletion = Math.min(
    100,
    Math.round(
      (answeredCount / QUIZ_QUESTIONS.length) * 60 +
        (currentUser.photos.length > 0 ? 15 : 0) +
        (currentUser.bio.length > 20 ? 15 : 0) +
        (currentUser.emailVerified ? 10 : 0)
    )
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Completion & Verification Status Banner */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="relative cursor-pointer group shrink-0" title="Click to upload your own profile photo">
              <img
                src={currentUser.photos[0]}
                alt={currentUser.fullName}
                className="h-20 w-20 rounded-3xl object-cover border-2 border-lavender-500 group-hover:opacity-85 transition"
              />
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-lavender-600 text-white shadow-md">
                <Camera className="h-3.5 w-3.5" />
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadUserPhotos}
                className="hidden"
              />
            </label>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-charcoal-900">
                  {currentUser.fullName}, {currentUser.age}
                </h1>
                {currentUser.emailVerified && currentUser.phoneVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Verified Roomie
                  </span>
                )}
              </div>
              <p className="text-xs text-charcoal-600 mt-0.5">
                {currentUser.occupation} @ {currentUser.organization} • {currentUser.preferredLocality},{' '}
                {currentUser.currentCity}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-xs font-extrabold text-lavender-700">
                  Profile Completion: {profileCompletion}%
                </span>
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="text-xs font-bold text-charcoal-900 underline hover:text-lavender-600"
                >
                  Edit 8 Essential Quiz Answers ({answeredCount}/{QUIZ_QUESTIONS.length}) →
                </button>
              </div>
            </div>
          </div>

          <div className="w-full md:w-64 space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Completion Score</span>
              <span className="text-lavender-700">{profileCompletion}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-cream-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-lavender-600 transition-all"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
          </div>
        </div>

        {savedBanner && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>Your profile changes and privacy preferences have been saved!</span>
          </div>
        )}
      </div>

      {/* Main Profile Editor & 5 Required Sections */}
      <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: About Me & Basic Info */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-lavender-600">
              1. About Me & Core Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  value={currentUser.fullName}
                  onChange={(e) => onUpdateUser({ fullName: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Occupation / Role</label>
                <input
                  type="text"
                  value={currentUser.occupation}
                  onChange={(e) => onUpdateUser({ occupation: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Current / Target City</label>
                <select
                  value={currentUser.currentCity}
                  onChange={(e) => onUpdateUser({ currentCity: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 px-3 py-2"
                >
                  {SUPPORTED_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Preferred Locality</label>
                <input
                  type="text"
                  value={currentUser.preferredLocality}
                  onChange={(e) => onUpdateUser({ preferredLocality: e.target.value })}
                  className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Min Monthly Rent Budget (₹)</label>
                <input
                  type="number"
                  value={currentUser.monthlyBudgetMin}
                  onChange={(e) => onUpdateUser({ monthlyBudgetMin: Number(e.target.value) })}
                  className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Max Monthly Rent Budget (₹)</label>
                <input
                  type="number"
                  value={currentUser.monthlyBudgetMax}
                  onChange={(e) => onUpdateUser({ monthlyBudgetMax: Number(e.target.value) })}
                  className="w-full rounded-xl border border-cream-300 px-3.5 py-2"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-bold block mb-1">Short Personal Bio</label>
              <textarea
                rows={3}
                value={currentUser.bio}
                onChange={(e) => onUpdateUser({ bio: e.target.value })}
                className="w-full rounded-xl border border-cream-300 p-3"
              />
            </div>

            <div className="text-xs">
              <label className="font-bold block mb-1">Extended About Me</label>
              <textarea
                rows={2}
                value={currentUser.aboutMe}
                onChange={(e) => onUpdateUser({ aboutMe: e.target.value })}
                className="w-full rounded-xl border border-cream-300 p-3"
              />
            </div>
          </div>

          {/* Section 2 & 3: My Lifestyle & My Living Preferences */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-lavender-600">
                2. My Lifestyle & 3. Living Preferences
              </h2>
              <button
                type="button"
                onClick={onOpenQuiz}
                className="text-xs font-bold text-lavender-600 hover:underline"
              >
                Update in Quiz →
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Sleep Schedule</span>
                <span className="font-bold text-charcoal-900">{currentUser.quizAnswers.q33}</span>
              </div>
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Cleanliness</span>
                <span className="font-bold text-charcoal-900">{currentUser.quizAnswers.q12}</span>
              </div>
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Food Preference</span>
                <span className="font-bold text-charcoal-900">{currentUser.quizAnswers.q17}</span>
              </div>
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Guest Policy</span>
                <span className="font-bold text-charcoal-900">{currentUser.quizAnswers.q23}</span>
              </div>
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Room Requirement</span>
                <span className="font-bold text-charcoal-900">{currentUser.quizAnswers.q42}</span>
              </div>
              <div className="rounded-2xl bg-cream-50 p-3 border border-cream-200">
                <span className="text-charcoal-500 block">Move-In Date</span>
                <span className="font-bold text-charcoal-900">{currentUser.moveInDate}</span>
              </div>
            </div>

            {/* Interests Manager */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold block">Interests & Hobbies</label>
              <div className="flex flex-wrap gap-2">
                {currentUser.interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1.5 rounded-full bg-lavender-50 border border-lavender-200 px-3 py-1 text-xs font-bold text-lavender-800"
                  >
                    {interest}
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateUser({
                          interests: currentUser.interests.filter((i) => i !== interest),
                        })
                      }
                      className="text-lavender-500 hover:text-coral-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  placeholder="Add an interest (e.g., Filter Coffee, Cycling)..."
                  className="flex-1 rounded-xl border border-cream-300 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newInterest.trim()) return;
                    onUpdateUser({
                      interests: [...currentUser.interests, newInterest.trim()],
                    });
                    setNewInterest('');
                  }}
                  className="rounded-xl bg-cream-200 px-3.5 py-2 text-xs font-bold text-charcoal-800"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          {/* Section 4 & 5: My Dealbreakers & What I Am Looking For */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-coral-600">
              4. My Dealbreakers & 5. What I Am Looking For
            </h2>

            <div className="text-xs">
              <label className="font-bold block mb-1">What I Am Looking For in a Roommate & Flat</label>
              <textarea
                rows={3}
                value={currentUser.whatImLookingFor}
                onChange={(e) => onUpdateUser({ whatImLookingFor: e.target.value })}
                className="w-full rounded-xl border border-cream-300 p-3"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-2xl bg-charcoal-900 px-6 py-3 text-xs font-bold text-white hover:bg-lavender-600 transition"
            >
              <Save className="h-4 w-4" />
              Save All Profile Updates
            </button>
          </div>
        </div>

        {/* Right Column: Multiple Photos, Privacy Settings, Verification & Account Security */}
        <div className="lg:col-span-4 space-y-6">
          {/* Multiple Photographs Gallery */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-charcoal-900">
                Your Profile Pictures ({currentUser.photos.length})
              </h3>
              <span className="text-[11px] font-semibold text-lavender-600">JPG / PNG / WebP</span>
            </div>

            {/* Direct Device File Upload Button */}
            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-lavender-300 bg-lavender-50/70 py-3.5 px-4 text-xs font-extrabold text-lavender-800 hover:bg-lavender-100/80 transition">
              <Upload className="h-4 w-4 text-lavender-600" />
              <span>Upload Your Own Pictures from Device</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadUserPhotos}
                className="hidden"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              {currentUser.photos.map((url, idx) => (
                <div
                  key={idx}
                  className={`relative group rounded-2xl overflow-hidden h-28 border-2 ${
                    idx === 0 ? 'border-lavender-600' : 'border-cream-200'
                  }`}
                >
                  <img src={url} alt={`Profile ${idx + 1}`} className="h-full w-full object-cover" />
                  {idx === 0 ? (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-lavender-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                      Main Photo
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = currentUser.photos[idx];
                        const rest = currentUser.photos.filter((_, i) => i !== idx);
                        onUpdateUser({ photos: [chosen, ...rest] });
                      }}
                      className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-charcoal-900/80 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-lavender-600"
                    >
                      <Star className="h-2.5 w-2.5" />
                      Set Main
                    </button>
                  )}
                  {currentUser.photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateUser({
                          photos: currentUser.photos.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-1.5 right-1.5 rounded-full bg-charcoal-900/80 p-1.5 text-white hover:bg-coral-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                placeholder="Or paste an image URL..."
                className="flex-1 rounded-xl border border-cream-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newPhotoUrl.trim()) return;
                  onUpdateUser({ photos: [...currentUser.photos, newPhotoUrl.trim()] });
                  setNewPhotoUrl('');
                }}
                className="rounded-xl bg-lavender-600 px-3 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-3">
            <h3 className="text-sm font-extrabold text-charcoal-900 flex items-center gap-1.5">
              <EyeOff className="h-4 w-4 text-lavender-600" />
              Granular Privacy Controls
            </h3>
            <label className="flex items-center justify-between gap-3 text-xs text-charcoal-700 cursor-pointer">
              <span>Hide smoking & drinking habits from public profile</span>
              <input
                type="checkbox"
                checked={currentUser.privacy.hideSmokingDrinking}
                onChange={(e) =>
                  onUpdateUser({
                    privacy: { ...currentUser.privacy, hideSmokingDrinking: e.target.checked },
                  })
                }
                className="accent-lavender-600 h-4 w-4"
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-xs text-charcoal-700 cursor-pointer">
              <span>Hide my online / last seen status in Messages</span>
              <input
                type="checkbox"
                checked={currentUser.privacy.hideLastSeen}
                onChange={(e) =>
                  onUpdateUser({
                    privacy: { ...currentUser.privacy, hideLastSeen: e.target.checked },
                  })
                }
                className="accent-lavender-600 h-4 w-4"
              />
            </label>
          </div>

          {/* Trust & Identity Verification Architecture */}
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-3 text-xs">
            <h3 className="text-sm font-extrabold text-charcoal-900 flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-600" />
              Trust & Verification Center
            </h3>
            <div className="flex items-center justify-between py-1">
              <span>Email Verification</span>
              <span className="font-bold text-emerald-700">
                {currentUser.emailVerified ? '✓ Verified' : 'Pending'}
              </span>
            </div>
            <div className="space-y-2 py-1 border-t border-cream-200 pt-2">
              <div className="flex items-center justify-between">
                <span>Phone OTP Verification</span>
                <span className="font-bold text-emerald-700">
                  {currentUser.phoneVerified ? '✓ Verified' : 'Not Verified'}
                </span>
              </div>
              {!currentUser.phoneVerified && (
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={otpPhoneInput}
                    onChange={(e) => setOtpPhoneInput(e.target.value)}
                    className="flex-1 rounded-xl border border-cream-300 px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(true);
                      onUpdateUser({ phoneVerified: true });
                    }}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 font-bold text-white"
                  >
                    {otpSent ? 'Verified' : 'Verify OTP'}
                  </button>
                </div>
              )}
            </div>
            <div className="py-1 border-t border-cream-200 pt-2 space-y-1">
              <div className="flex items-center justify-between">
                <span>Gov-ID Provider Badge</span>
                <span className="font-bold text-charcoal-700">
                  {currentUser.govIdVerified ? '✓ Verified' : 'Optional (Webhook)'}
                </span>
              </div>
              <p className="text-[11px] text-charcoal-500">
                Government ID numbers are never stored or exposed publicly. Configure `IDENTITY_VERIFICATION_WEBHOOK_SECRET`
                in `.env` for live DigiLocker/Stripe Identity verification.
              </p>
            </div>
          </div>

          {/* Account Deletion */}
          <div className="rounded-3xl border border-coral-200 bg-coral-50/50 p-5 space-y-2 text-xs">
            <h4 className="font-extrabold text-coral-600">Danger Zone: Account Deletion</h4>
            <p className="text-charcoal-600">
              Permanently delete your account, questionnaire answers, and chat history.
            </p>
            <button
              type="button"
              onClick={onDeleteAccount}
              className="rounded-xl bg-coral-600 px-4 py-2 font-bold text-white hover:bg-coral-700"
            >
              Delete My Account & Reset Session
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

// ============================================================================
// SECTION 15: ADMIN PANEL
// ============================================================================
interface AdminPanelViewProps {
  users: UserProfile[];
  properties: PropertyListing[];
  reports: SafetyReport[];
  onToggleSuspendUser: (userId: string) => void;
  onRemoveProperty: (propId: string) => void;
  onResolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  users,
  properties,
  reports,
  onToggleSuspendUser,
  onRemoveProperty,
  onResolveReport,
}) => {
  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-5">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
            Authorized Administrator Console
          </span>
          <h1 className="text-2xl font-extrabold text-charcoal-900">
            Roomie Trust, Safety & Platform Analytics
          </h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-cream-50 border border-cream-200 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-charcoal-500">
              <span>Registered Users</span>
              <Users className="h-4 w-4 text-lavender-600" />
            </div>
            <p className="text-2xl font-extrabold text-charcoal-900 mt-1">{users.length}</p>
          </div>
          <div className="rounded-2xl bg-cream-50 border border-cream-200 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-charcoal-500">
              <span>Active Room Listings</span>
              <Building2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold text-charcoal-900 mt-1">
              {properties.filter((p) => p.status === 'available').length}
            </p>
          </div>
          <div className="rounded-2xl bg-cream-50 border border-cream-200 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-charcoal-500">
              <span>Safety Reports</span>
              <Flag className="h-4 w-4 text-coral-500" />
            </div>
            <p className="text-2xl font-extrabold text-charcoal-900 mt-1">
              {reports.filter((r) => r.status === 'pending').length} Pending
            </p>
          </div>
          <div className="rounded-2xl bg-cream-50 border border-cream-200 p-4">
            <div className="flex items-center justify-between text-xs font-bold text-charcoal-500">
              <span>Avg Match Score</span>
              <BarChart3 className="h-4 w-4 text-lavender-600" />
            </div>
            <p className="text-2xl font-extrabold text-charcoal-900 mt-1">89.4%</p>
          </div>
        </div>
      </div>

      {/* Reported Accounts & Suspicious Listings Queue */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
        <h2 className="text-lg font-extrabold text-charcoal-900 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-coral-500" />
          Moderation Queue: Reported Profiles & Listings
        </h2>

        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl border border-cream-200 bg-cream-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      rep.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {rep.status}
                  </span>
                  <span className="font-extrabold text-charcoal-900">
                    {rep.targetName} ({rep.targetType})
                  </span>
                </div>
                <p className="text-charcoal-700">
                  <strong>Reason:</strong> {rep.reason} — {rep.details}
                </p>
                <p className="text-[11px] text-charcoal-500">
                  Reported by {rep.reporterName} • {rep.createdAt}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onResolveReport(rep.id, 'resolved')}
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-700"
                >
                  Resolve & Action
                </button>
                <button
                  type="button"
                  onClick={() => onResolveReport(rep.id, 'dismissed')}
                  className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 font-bold text-charcoal-700"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User & Property Management Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registered Users */}
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-charcoal-900">Manage Registered Users</h2>
          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl border border-cream-200 p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img src={u.photos[0]} alt={u.fullName} className="h-10 w-10 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold text-charcoal-900">
                      {u.fullName} ({u.currentCity})
                    </p>
                    <p className="text-[11px] text-charcoal-500">
                      {u.emailVerified && u.phoneVerified ? 'Verified Email & Phone' : 'Unverified'} • Status:{' '}
                      <strong>{u.accountStatus}</strong>
                    </p>
                  </div>
                </div>
                {u.id !== 'user-me' && (
                  <button
                    type="button"
                    onClick={() => onToggleSuspendUser(u.id)}
                    className={`rounded-xl px-3 py-1.5 font-bold ${
                      u.accountStatus === 'suspended'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-coral-50 text-coral-600 border border-coral-200'
                    }`}
                  >
                    {u.accountStatus === 'suspended' ? 'Restore' : 'Suspend'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Property Listings Management */}
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-charcoal-900">Manage Property Listings</h2>
          <div className="space-y-2.5">
            {properties.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-cream-200 p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-charcoal-900 line-clamp-1">{p.title}</p>
                  <p className="text-[11px] text-charcoal-500">
                    {p.locality}, {p.city} • ₹{p.monthlyRent.toLocaleString('en-IN')}/mo • Status:{' '}
                    <strong>{p.status}</strong>
                  </p>
                </div>
                {p.status === 'available' && (
                  <button
                    type="button"
                    onClick={() => onRemoveProperty(p.id)}
                    className="rounded-xl bg-coral-50 border border-coral-200 px-3 py-1.5 font-bold text-coral-600 hover:bg-coral-100"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
