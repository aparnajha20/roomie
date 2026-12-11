import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Upload,
  Trash2,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { LightDismissDialog } from './LightDismissDialog';
import { SUPPORTED_CITIES } from '../data/demoData';
import { UserProfile } from '../types/roomie';
import { readMultipleImageFiles } from '../lib/imageUpload';
import {
  authenticateUserAccount,
  evaluatePasswordStrength,
  isEmailAlreadyUsed,
  registerUserAccount,
  requestPasswordReset,
} from '../lib/authStore';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onSuccessAuth: (authenticatedProfile: UserProfile, isNewSignup: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode,
  onClose,
  onSuccessAuth,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Core Account & Profile Fields (Single Clean Step)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState<number>(23);
  const [gender, setGender] = useState<UserProfile['gender']>('Male');
  const [occupation, setOccupation] = useState<UserProfile['occupation']>('Working Professional');
  const [organization, setOrganization] = useState('');
  const [currentCity, setCurrentCity] = useState('Bangalore');
  const [preferredLocality, setPreferredLocality] = useState('');
  const [monthlyBudgetMin, setMonthlyBudgetMin] = useState<number>(12000);
  const [monthlyBudgetMax, setMonthlyBudgetMax] = useState<number>(20000);
  const [moveInDate, setMoveInDate] = useState<UserProfile['moveInDate']>('Within 1 Month');
  const [bio, setBio] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(false);
    setShowPassword(false);
  }, [initialMode, open]);

  const strength = evaluatePasswordStrength(password);
  const duplicateEmailLive =
    mode === 'signup' && email.trim().length > 3 && isEmailAlreadyUsed(email);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const dataUrls = await readMultipleImageFiles(files);
      setUploadedPhotos((prev) => [...prev, ...dataUrls]);
      setErrorMsg(null);
    } catch {
      setErrorMsg('Could not read the selected image file.');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'reset') {
      setLoading(true);
      try {
        const res = await requestPasswordReset(email);
        if (!res.ok) {
          setErrorMsg(res.error);
          return;
        }
        setInfoMsg(res.message);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to process password reset request.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter both your Email ID and Password.');
        return;
      }

      setLoading(true);
      try {
        const res = await authenticateUserAccount(email, password);
        if (!res.ok) {
          setErrorMsg(res.error);
          return;
        }
        onSuccessAuth(res.profile, false);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to sign in right now. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Mode === 'signup' (Clean 1-Step Sign Up)
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid Email ID.');
      return;
    }
    if (!strength.isValid) {
      setErrorMsg(
        'Password must be at least 8 characters and include a number plus uppercase/lowercase letters or a special symbol.'
      );
      return;
    }
    if (Number(age) < 18) {
      setErrorMsg('You must be 18 or older to join Roomie.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerUserAccount({
        fullName: fullName.trim(),
        email,
        password,
        age: Number(age),
        gender,
        occupation,
        organization,
        currentCity,
        preferredLocality: preferredLocality.trim() || currentCity,
        monthlyBudgetMin: Number(monthlyBudgetMin),
        monthlyBudgetMax: Number(monthlyBudgetMax),
        moveInDate,
        bio,
        photos: uploadedPhotos,
      });

      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }

      onSuccessAuth(res.profile, true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LightDismissDialog
      open={open}
      onClose={onClose}
      title={
        mode === 'signup'
          ? 'Create Your Roomie Account'
          : mode === 'login'
          ? 'Sign In to Roomie'
          : 'Reset Your Password'
      }
      subtitle={
        mode === 'signup'
          ? 'Set up your profile in one quick step'
          : mode === 'login'
          ? 'Welcome back — enter your email and password'
          : 'Enter your registered Email ID to receive reset instructions'
      }
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Mode Switcher Tabs */}
        {mode !== 'reset' ? (
          <div className="grid grid-cols-2 rounded-2xl bg-cream-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`rounded-xl py-2.5 transition ${
                mode === 'login' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`rounded-xl py-2.5 transition ${
                mode === 'signup' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
              }`}
            >
              Sign Up
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-lavender-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </button>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-coral-50 border border-coral-200 p-3 text-xs font-semibold text-coral-600 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div className="roomie-field">
              <label htmlFor="full-name" className="block text-xs font-bold text-charcoal-800 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                id="full-name"
                name="full-name"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
              />
            </div>
          )}

          {/* Email ID */}
          <div className="roomie-field">
            <label htmlFor="auth-email" className="block text-xs font-bold text-charcoal-800 mb-1">
              Email ID *
            </label>
            <input
              type="email"
              id="auth-email"
              name="email"
              autoComplete="username"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm focus:outline-none ${
                duplicateEmailLive
                  ? 'border-coral-500 bg-coral-50/40'
                  : 'border-cream-300 focus:border-lavender-500'
              }`}
            />
            {duplicateEmailLive && (
              <p className="mt-1 text-xs font-extrabold text-coral-600 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Email already exists — please Sign In instead</span>
              </p>
            )}
          </div>

          {/* Password Field */}
          {mode !== 'reset' && (
            <div className="roomie-field space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-bold text-charcoal-800">
                  Password *
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                      setInfoMsg(null);
                    }}
                    className="text-[11px] font-semibold text-lavender-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="auth-password"
                  name={mode === 'signup' ? 'new-password' : 'current-password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  minLength={mode === 'signup' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup' ? 'Min 8 chars, number & upper/symbol' : 'Enter your password'
                  }
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 pr-12 text-sm focus:border-lavender-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-charcoal-600 hover:text-charcoal-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {mode === 'signup' && password.length > 0 && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full ${
                          strength.score >= idx
                            ? strength.score >= 3
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                            : 'bg-cream-200'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] font-semibold text-charcoal-600">
                    <span className={strength.checks.minLength ? 'text-emerald-700' : ''}>
                      {strength.checks.minLength ? '✓' : '○'} 8+ chars
                    </span>
                    <span className={strength.checks.hasNumber ? 'text-emerald-700' : ''}>
                      {strength.checks.hasNumber ? '✓' : '○'} 1 number
                    </span>
                    <span
                      className={
                        strength.checks.hasUpperAndLower || strength.checks.hasSpecial
                          ? 'text-emerald-700'
                          : ''
                      }
                    >
                      {strength.checks.hasUpperAndLower || strength.checks.hasSpecial ? '✓' : '○'}{' '}
                      Upper/lower or symbol
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile Details right inside the single Sign-Up step */}
          {mode === 'signup' && (
            <>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="age-input" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Age (18+) *
                  </label>
                  <input
                    type="number"
                    id="age-input"
                    min={18}
                    max={99}
                    required
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="gender-input" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Gender *
                  </label>
                  <select
                    id="gender-input"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as UserProfile['gender'])}
                    className="w-full rounded-xl border border-cream-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-Binary</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="occ-input" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Occupation *
                  </label>
                  <select
                    id="occ-input"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value as UserProfile['occupation'])}
                    className="w-full rounded-xl border border-cream-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="Working Professional">Working Professional</option>
                    <option value="Student">Student</option>
                    <option value="Freelancer">Freelancer</option>
                    <option value="Founder">Founder</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="city" className="block text-xs font-bold text-charcoal-800 mb-1">
                    City *
                  </label>
                  <select
                    id="city"
                    value={currentCity}
                    onChange={(e) => setCurrentCity(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                  >
                    {SUPPORTED_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="locality" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Area / Locality *
                  </label>
                  <input
                    type="text"
                    id="locality"
                    required
                    value={preferredLocality}
                    onChange={(e) => setPreferredLocality(e.target.value)}
                    placeholder="e.g., Indiranagar, Baner, Rohini"
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="budget-min" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Min Budget (₹)
                  </label>
                  <input
                    type="number"
                    id="budget-min"
                    step={1000}
                    value={monthlyBudgetMin}
                    onChange={(e) => setMonthlyBudgetMin(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="budget-max" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Max Budget (₹)
                  </label>
                  <input
                    type="number"
                    id="budget-max"
                    step={1000}
                    value={monthlyBudgetMax}
                    onChange={(e) => setMonthlyBudgetMax(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="move-in" className="block text-xs font-bold text-charcoal-800 mb-1">
                    Move-in Date
                  </label>
                  <select
                    id="move-in"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value as UserProfile['moveInDate'])}
                    className="w-full rounded-xl border border-cream-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="Immediately">Immediately</option>
                    <option value="Within 1 Month">Within 1 Month</option>
                    <option value="1–3 Months">1–3 Months</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="org-input" className="block text-xs font-bold text-charcoal-800 mb-1">
                  Company / College & Short Bio
                </label>
                <input
                  type="text"
                  id="org-input"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Company or College name"
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs mb-2"
                />
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell potential roommates a little about yourself..."
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
                />
              </div>

              {/* Optional Profile Picture Upload */}
              <div className="rounded-2xl border border-lavender-200 bg-lavender-50/50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-charcoal-900">
                    Profile Picture (Optional • {uploadedPhotos.length} added)
                  </span>
                </div>

                {uploadedPhotos.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {uploadedPhotos.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative h-14 w-14 shrink-0 rounded-2xl overflow-hidden border-2 border-lavender-500 shadow-sm"
                      >
                        <img
                          src={src}
                          alt={`Uploaded photo ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 rounded-full bg-coral-600 p-1 text-white"
                          title="Remove photo"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-lavender-400 bg-white py-2 px-3 text-xs font-extrabold text-lavender-700 hover:bg-lavender-50 transition">
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploadedPhotos.length > 0
                      ? '+ Add More Pictures'
                      : 'Upload Your Picture from Device (Optional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadPhotos}
                    className="hidden"
                  />
                </label>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-lavender-600 py-3.5 text-sm font-bold text-white shadow-md shadow-lavender-600/20 hover:bg-lavender-700 transition disabled:opacity-60"
          >
            {loading
              ? mode === 'signup'
                ? 'Creating Account...'
                : mode === 'login'
                ? 'Signing In...'
                : 'Sending Reset Link...'
              : mode === 'signup'
              ? 'Create Account & Enter Roomie →'
              : mode === 'login'
              ? 'Sign In'
              : 'Send Password Reset Link'}
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-charcoal-500 pt-0.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Salted SHA-256 Encrypted Authentication • Synced to Supabase</span>
        </div>
      </div>
    </LightDismissDialog>
  );
};
