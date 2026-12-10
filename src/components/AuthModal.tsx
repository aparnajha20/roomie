import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Upload,
  Trash2,
  Mail,
} from 'lucide-react';
import { LightDismissDialog } from './LightDismissDialog';
import { SUPPORTED_CITIES } from '../data/demoData';
import { UserProfile } from '../types/roomie';
import { readMultipleImageFiles } from '../lib/imageUpload';
import {
  authenticateUserAccount,
  evaluatePasswordStrength,
  findAccountByEmailOrPhone,
  isEmailAlreadyUsed,
  registerUserAccount,
} from '../lib/authStore';
import {
  sendRealSupabaseOtp,
  supabase,
  verifyRealSupabaseOtp,
} from '../lib/supabaseClient';

const SIGNUP_DRAFT_KEY = 'roomie_pending_signup_draft';
const CONFIRMED_EMAIL_KEY = 'roomie_email_confirmed_address';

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
  // Two-step Sign-Up: Step 1 = Email Auth/Verification -> Step 2 = Fill Profile Details (Age, City, College, Photo)
  const [signupStep, setSignupStep] = useState<'auth' | 'details'>('auth');
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [showPassword, setShowPassword] = useState(false);

  // Step 1: Account Credentials (Email Only)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Personal Profile Details (Filled After Email Verification / Sign-In)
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

  // Email OTP / Verification Link State
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [sendingOtp, setSendingOtp] = useState<boolean>(false);
  const [verifyingOtp, setVerifyingOtp] = useState<boolean>(false);
  const [enteredOtp, setEnteredOtp] = useState<string>('');
  const [otpVerified, setOtpVerified] = useState<boolean>(false);
  const [otpSentTarget, setOtpSentTarget] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setSignupStep('auth');
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(false);

    if (initialMode === 'login') {
      return;
    }

    try {
      const rawDraft = localStorage.getItem(SIGNUP_DRAFT_KEY);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft.fullName) setFullName(draft.fullName);
        if (draft.email) setEmail(draft.email);
        if (draft.password) setPassword(draft.password);
        if (draft.age) setAge(Number(draft.age));
        if (draft.gender) setGender(draft.gender);
        if (draft.occupation) setOccupation(draft.occupation);
        if (draft.organization) setOrganization(draft.organization);
        if (draft.currentCity) setCurrentCity(draft.currentCity);
        if (draft.preferredLocality) setPreferredLocality(draft.preferredLocality);
        if (draft.monthlyBudgetMin) setMonthlyBudgetMin(Number(draft.monthlyBudgetMin));
        if (draft.monthlyBudgetMax) setMonthlyBudgetMax(Number(draft.monthlyBudgetMax));
        if (draft.moveInDate) setMoveInDate(draft.moveInDate);
        if (draft.bio) setBio(draft.bio);
        if (Array.isArray(draft.uploadedPhotos) && draft.uploadedPhotos.length > 0) {
          setUploadedPhotos(draft.uploadedPhotos);
        }
      }

      // Only jump directly to Step 2 when in Sign Up mode AND this email has no completed profile yet
      const confirmedEmail = localStorage.getItem(CONFIRMED_EMAIL_KEY);
      if (confirmedEmail) {
        const existing = findAccountByEmailOrPhone(confirmedEmail);
        if (existing) {
          localStorage.removeItem(CONFIRMED_EMAIL_KEY);
        } else {
          setEmail((prev) => prev || confirmedEmail);
          setOtpVerified(true);
          setMode('signup');
          setSignupStep('details');
          setInfoMsg(`✓ Email (${confirmedEmail}) verified! Now fill in your age, details, and photo below.`);
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [initialMode, open]);

  // Save draft whenever signup fields change so clicking the Gmail link preserves user inputs
  useEffect(() => {
    if (mode !== 'signup') return;
    if (!fullName && !email) return;
    try {
      localStorage.setItem(
        SIGNUP_DRAFT_KEY,
        JSON.stringify({
          fullName,
          email,
          password,
          age,
          gender,
          occupation,
          organization,
          currentCity,
          preferredLocality,
          monthlyBudgetMin,
          monthlyBudgetMax,
          moveInDate,
          bio,
          uploadedPhotos,
        })
      );
    } catch {
      // Ignore storage quota
    }
  }, [
    mode,
    fullName,
    email,
    password,
    age,
    gender,
    occupation,
    organization,
    currentCity,
    preferredLocality,
    monthlyBudgetMin,
    monthlyBudgetMax,
    moveInDate,
    bio,
    uploadedPhotos,
  ]);

  // Automatically handle email confirmation only when no completed profile exists yet
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user?.email) {
        const verifiedAddr = session.user.email.toLowerCase();
        const existing = findAccountByEmailOrPhone(verifiedAddr);
        if (existing) {
          localStorage.removeItem(CONFIRMED_EMAIL_KEY);
          return;
        }
        localStorage.setItem(CONFIRMED_EMAIL_KEY, verifiedAddr);
        setEmail((prev) => prev || verifiedAddr);
        setOtpVerified(true);
        setErrorMsg(null);
        setMode('signup');
        setSignupStep('details');
        setInfoMsg(`✓ Email (${verifiedAddr}) confirmed! Now fill in your age, details, and photo below.`);
      }
    });

    const onStorageChange = (e: StorageEvent) => {
      if (e.key === CONFIRMED_EMAIL_KEY && e.newValue) {
        const existing = findAccountByEmailOrPhone(e.newValue);
        if (existing) return;
        setEmail((prev) => prev || e.newValue || '');
        setOtpVerified(true);
        setErrorMsg(null);
        setMode('signup');
        setSignupStep('details');
        setInfoMsg(`✓ Email (${e.newValue}) confirmed! Now fill in your age, details, and photo below.`);
      }
    };
    window.addEventListener('storage', onStorageChange);

    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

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

  // Send Email Verification / OTP
  const handleSendEmailOtp = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid Email ID first.');
      return;
    }

    if (mode === 'signup') {
      if (isEmailAlreadyUsed(cleanEmail)) {
        setErrorMsg('Email already exists!');
        return;
      }
    } else if (mode === 'login') {
      const account = findAccountByEmailOrPhone(cleanEmail);
      if (!account) {
        setErrorMsg(`No account found for "${cleanEmail}". Please Sign Up first!`);
        return;
      }
    }

    setSendingOtp(true);
    const res = await sendRealSupabaseOtp({ channel: 'email', email: cleanEmail });
    setSendingOtp(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Could not send verification email.');
      return;
    }

    setOtpSent(true);
    setEnteredOtp('');
    setOtpVerified(false);
    setOtpSentTarget(res.target);
  };

  const handleVerifyOtpCode = async () => {
    const candidate = enteredOtp.trim();
    if (!otpSent) {
      setErrorMsg('Please click "Send Email OTP" first.');
      return;
    }
    if (candidate.length < 6) {
      setErrorMsg('Please enter the 6-digit OTP from your email (or click the Confirm link in your email).');
      return;
    }

    setVerifyingOtp(true);
    const res = await verifyRealSupabaseOtp({
      channel: 'email',
      email,
      token: candidate,
    });
    setVerifyingOtp(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid OTP code.');
      setOtpVerified(false);
      return;
    }

    setOtpVerified(true);
    setErrorMsg(null);
    if (mode === 'signup') {
      setSignupStep('details');
      setInfoMsg('✓ Email verified! Now fill in your age, details, and photo below.');
    }
  };

  // Step 1 Submit: Verify Email / Credentials -> Move to Step 2 (Fill Details)
  const handleStepOneContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'reset') {
      setInfoMsg(`Password reset link sent to ${email || 'your email'}.`);
      return;
    }

    if (mode === 'login') {
      if (loginMethod === 'otp') {
        const account = findAccountByEmailOrPhone(email);
        if (!account) {
          setErrorMsg(`No account found for "${email.trim()}". Please Sign Up first!`);
          return;
        }
        if (!otpVerified) {
          await handleVerifyOtpCode();
          return;
        }
        onSuccessAuth(account.profile, false);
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

    // Mode === 'signup' (Step 1 -> Step 2)
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid Email ID.');
      return;
    }
    if (isEmailAlreadyUsed(cleanEmail)) {
      setErrorMsg('Email already exists!');
      return;
    }
    if (!strength.isValid && !otpVerified) {
      setErrorMsg('Please enter a valid password (min 8 characters + number) or verify your email first.');
      return;
    }

    // Advance to Step 2: Fill Age, City, College, Bio, and Upload Picture
    setSignupStep('details');
  };

  // Step 2 Submit: Save Profile Details (Age, City, College, Photo) & Enter Roomie
  const handleStepTwoSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (Number(age) < 18) {
      setErrorMsg('You must be 18 or older to join Roomie.');
      return;
    }
    if (uploadedPhotos.length === 0) {
      setErrorMsg('Please upload at least 1 picture of yourself.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerUserAccount({
        fullName: fullName.trim() || email.split('@')[0],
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

      localStorage.removeItem(SIGNUP_DRAFT_KEY);
      localStorage.removeItem(CONFIRMED_EMAIL_KEY);
      onSuccessAuth(res.profile, true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not save profile. Please try again.');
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
          ? signupStep === 'details'
            ? 'Step 2: Complete Your Profile Details'
            : 'Sign Up with Email'
          : mode === 'login'
          ? 'Sign In'
          : 'Reset Password'
      }
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Mode Switcher Tabs (Only shown in Step 1) */}
        {signupStep === 'auth' && (
          <div className="grid grid-cols-2 rounded-2xl bg-cream-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
                setOtpSent(false);
                setOtpVerified(false);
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
                setOtpSent(false);
                setOtpVerified(false);
              }}
              className={`rounded-xl py-2.5 transition ${
                mode === 'signup' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-coral-50 border border-coral-200 p-3 text-xs font-semibold text-coral-600 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* =====================================================================
            STEP 1: EMAIL SIGN UP / SIGN IN
           ===================================================================== */}
        {signupStep === 'auth' && (
          <form onSubmit={handleStepOneContinue} className="space-y-3.5">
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

            {/* Email ID Only */}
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
                onChange={(e) => {
                  setEmail(e.target.value);
                  setOtpVerified(false);
                }}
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
                  <span>Email already exists</span>
                </p>
              )}
            </div>

            {/* Email Verification Box (Sign Up) */}
            {mode === 'signup' && (
              <div className="rounded-2xl border border-lavender-200 bg-lavender-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-charcoal-900 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-lavender-600" />
                    Email Verification
                  </span>
                  {otpVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <CheckCircle2 className="h-3 w-3" />
                      Email Verified
                    </span>
                  )}
                </div>

                {!otpVerified && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={sendingOtp}
                        onClick={handleSendEmailOtp}
                        className="shrink-0 rounded-xl bg-charcoal-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-lavender-600 transition disabled:opacity-60"
                      >
                        {sendingOtp ? 'Sending...' : otpSent ? 'Resend Email' : 'Send Verification Email'}
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={8}
                        value={enteredOtp}
                        onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="OTP code (or click link in email)"
                        className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-bold text-center focus:border-lavender-500 focus:outline-none"
                      />
                      {enteredOtp.length >= 6 && (
                        <button
                          type="button"
                          disabled={verifyingOtp}
                          onClick={handleVerifyOtpCode}
                          className="shrink-0 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                        >
                          Verify
                        </button>
                      )}
                    </div>

                    {otpSent && (
                      <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                        ✓ Verification email sent to <strong>{otpSentTarget}</strong>! Open your email and click{' '}
                        <strong>"Confirm your mail"</strong> — it will automatically bring you to Step 2 to fill your age and details.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Sign-In Method Switcher (Password vs Email OTP) */}
            {mode === 'login' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 rounded-xl bg-cream-100 p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setLoginMethod('password')}
                    className={`rounded-lg py-1.5 transition ${
                      loginMethod === 'password'
                        ? 'bg-white text-charcoal-900 shadow-sm'
                        : 'text-charcoal-600'
                    }`}
                  >
                    Use Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginMethod('otp')}
                    className={`rounded-lg py-1.5 transition ${
                      loginMethod === 'otp'
                        ? 'bg-white text-charcoal-900 shadow-sm'
                        : 'text-charcoal-600'
                    }`}
                  >
                    Use Email OTP
                  </button>
                </div>

                {loginMethod === 'otp' && (
                  <div className="rounded-2xl border border-lavender-200 bg-lavender-50/70 p-3.5 space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={sendingOtp}
                        onClick={handleSendEmailOtp}
                        className="shrink-0 rounded-xl bg-charcoal-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-lavender-600 transition disabled:opacity-60"
                      >
                        {sendingOtp ? 'Sending...' : otpSent ? 'Resend Email' : 'Send Email OTP'}
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={8}
                        value={enteredOtp}
                        onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter OTP from Email"
                        className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-bold tracking-widest text-center"
                      />
                      <button
                        type="button"
                        disabled={verifyingOtp}
                        onClick={handleVerifyOtpCode}
                        className="shrink-0 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition disabled:opacity-60"
                      >
                        Verify
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Password Field */}
            {mode !== 'reset' && (mode === 'signup' || loginMethod === 'password') && (
              <div className="roomie-field space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs font-bold text-charcoal-800">
                    Password *
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('reset')}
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
                    required={mode === 'signup' || loginMethod === 'password'}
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
                  <div className="grid grid-cols-4 gap-1.5 pt-0.5">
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
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-lavender-600 py-3.5 text-sm font-bold text-white shadow-md shadow-lavender-600/20 hover:bg-lavender-700 transition disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Continue to Profile Details →'
                : mode === 'login'
                ? 'Sign In'
                : 'Send Reset Link'}
            </button>
          </form>
        )}

        {/* =====================================================================
            STEP 2: FILL PROFILE DETAILS (AGE, GENDER, CITY, COLLEGE, PHOTO)
            Shown right after Email Confirmation / Step 1
           ===================================================================== */}
        {mode === 'signup' && signupStep === 'details' && (
          <form onSubmit={handleStepTwoSaveProfile} className="space-y-3.5">
            <div className="rounded-2xl bg-lavender-50 border border-lavender-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                Creating profile for <strong>{email}</strong> ({fullName || 'New Member'})
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(CONFIRMED_EMAIL_KEY);
                    setSignupStep('auth');
                  }}
                  className="font-bold text-lavender-700 hover:underline"
                >
                  Edit Email
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(CONFIRMED_EMAIL_KEY);
                    setMode('login');
                    setSignupStep('auth');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="font-bold text-charcoal-700 hover:underline"
                >
                  Sign In Instead
                </button>
              </div>
            </div>

            {!fullName.trim() && (
              <div className="roomie-field">
                <label htmlFor="step2-name" className="block text-xs font-bold text-charcoal-800 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="step2-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs"
                />
              </div>
            )}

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
                  placeholder="e.g., Indiranagar, Baner, Andheri"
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
                placeholder="Short bio about yourself..."
                className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            {/* Upload User's Own Profile Pictures */}
            <div className="rounded-2xl border border-lavender-200 bg-lavender-50/50 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-charcoal-900">
                  Your Profile Pictures * ({uploadedPhotos.length} added)
                </span>
              </div>

              {uploadedPhotos.length > 0 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {uploadedPhotos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative h-16 w-16 shrink-0 rounded-2xl overflow-hidden border-2 border-lavender-500 shadow-sm"
                    >
                      <img
                        src={src}
                        alt={`Your photo ${idx + 1}`}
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

              <label className="w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-lavender-400 bg-white py-2.5 px-3 text-xs font-extrabold text-lavender-700 hover:bg-lavender-50 transition">
                <Upload className="h-4 w-4" />
                <span>
                  {uploadedPhotos.length > 0
                    ? '+ Add More Pictures'
                    : 'Upload Your Picture from Device *'}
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

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-lavender-600 py-3.5 text-sm font-bold text-white shadow-md shadow-lavender-600/20 hover:bg-lavender-700 transition disabled:opacity-60"
            >
              {loading ? 'Saving Profile...' : 'Save My Profile & Continue →'}
            </button>
          </form>
        )}
      </div>
    </LightDismissDialog>
  );
};
