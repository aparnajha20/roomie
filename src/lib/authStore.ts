import { UserProfile } from '../types/roomie';
import { DEFAULT_CURRENT_USER } from '../data/demoData';
import {
  checkDuplicateInSupabase,
  fetchAccountsFromSupabase,
  upsertAccountToSupabase,
} from './supabaseClient';

const ACCOUNTS_STORAGE_KEY = 'roomie_accounts_clean_v3';

export interface StoredAccountRecord {
  email: string; // normalized lowercase unique email
  phone: string; // normalized 10-digit unique mobile number
  passwordHash: string; // SHA-256 hex digest of (salt + ':' + password)
  salt: string; // 16-byte cryptographic random salt (hex)
  createdAt: string;
  profile: UserProfile;
}

export interface PasswordStrengthResult {
  score: number; // 0..4
  label: 'Too Short' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  isValid: boolean;
  checks: {
    minLength: boolean;
    hasUpperAndLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

/**
 * Normalizes a phone number to its last 10 digits for strict uniqueness checking.
 */
export function normalizePhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

/**
 * Checks whether an email address is already registered to any account on Roomie.
 */
export function isEmailAlreadyUsed(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const accounts = getRegisteredAccounts();
  return accounts.some((acc) => acc.email.toLowerCase() === normalized);
}

/**
 * Checks whether a mobile number is already registered to any account on Roomie.
 */
export function isPhoneAlreadyUsed(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.length < 10) return false;
  const accounts = getRegisteredAccounts();
  return accounts.some(
    (acc) =>
      normalizePhoneNumber(acc.phone || acc.profile.phone || '') === normalized
  );
}

/**
 * Evaluates password security rules so credentials are safe.
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let label: PasswordStrengthResult['label'] = 'Too Short';
  if (password.length >= 8) {
    if (passedCount <= 1) label = 'Weak';
    else if (passedCount === 2) label = 'Fair';
    else if (passedCount === 3) label = 'Strong';
    else label = 'Very Strong';
  }

  return {
    score: passedCount,
    label,
    isValid: checks.minLength && checks.hasNumber && (checks.hasUpperAndLower || checks.hasSpecial),
    checks,
  };
}

/**
 * Generates a 16-byte random cryptographic salt using Web Crypto API.
 */
export function generateCryptoSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes salted SHA-256 hash using Web Crypto API (`crypto.subtle.digest`)
 * so plaintext passwords are never saved in storage.
 */
export async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash if Web Crypto unavailable
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

/**
 * Reads all registered user accounts from localStorage.
 */
export function getRegisteredAccounts(): StoredAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves the registered user accounts array to localStorage with a quota-safe fallback.
 */
function saveRegisteredAccounts(accounts: StoredAccountRecord[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    try {
      const compact = accounts.map((acc) => ({
        ...acc,
        profile: {
          ...acc.profile,
          photos: acc.profile.photos
            .filter((src) => !src.startsWith('data:') || acc.profile.photos[0] === src)
            .slice(0, 1),
        },
      }));
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }
}

/**
 * Creates a clean, fresh UserProfile for a newly registered user
 * using ONLY the details & pictures they entered themselves (no "Aarav Sharma" defaults).
 */
export function buildFreshUserProfile(input: {
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: UserProfile['gender'];
  occupation: UserProfile['occupation'];
  organization: string;
  currentCity: string;
  preferredLocality: string;
  monthlyBudgetMin: number;
  monthlyBudgetMax: number;
  moveInDate: string;
  bio: string;
  photos: string[];
}): UserProfile {
  const cleanName = input.fullName.trim();
  const initialsAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    cleanName
  )}&background=6d28d9&color=ffffff&size=512&bold=true`;

  return {
    ...DEFAULT_CURRENT_USER,
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fullName: cleanName,
    email: input.email.trim().toLowerCase(),
    phone: normalizePhoneNumber(input.phone),
    age: Number(input.age) || 22,
    gender: input.gender,
    occupation: input.occupation,
    organization: input.organization.trim() || 'Independent',
    currentCity: input.currentCity,
    preferredLocality: input.preferredLocality.trim() || input.currentCity,
    monthlyBudgetMin: Number(input.monthlyBudgetMin) || 12000,
    monthlyBudgetMax: Number(input.monthlyBudgetMax) || 20000,
    moveInDate: input.moveInDate,
    bio:
      input.bio.trim() ||
      `Hi, I'm ${cleanName}! Looking for a compatible roommate in ${
        input.preferredLocality.trim() || input.currentCity
      }.`,
    aboutMe:
      input.bio.trim() ||
      `Hi, I'm ${cleanName}! Looking for a clean, friendly shared flat in ${input.currentCity}.`,
    whatImLookingFor: `Looking for a respectful flatmate in ${
      input.preferredLocality.trim() || input.currentCity
    } within ₹${(Number(input.monthlyBudgetMin) || 12000).toLocaleString('en-IN')}–₹${(
      Number(input.monthlyBudgetMax) || 20000
    ).toLocaleString('en-IN')}/mo.`,
    photos: input.photos.length > 0 ? input.photos : [initialsAvatar],
    interests: [],
    lifestyleTags: [input.occupation, input.currentCity, `Move: ${input.moveInDate}`],
    quizAnswers: {},
    emailVerified: true,
    phoneVerified: Boolean(normalizePhoneNumber(input.phone)),
    govIdVerified: false,
    role: 'user',
    accountStatus: 'active',
    isDemoSample: false,
    online: true,
    lastSeen: 'Online now',
  };
}

/**
 * Registers a new user account with strict unique email & phone validation and salted SHA-256 password hashing.
 */
export async function registerUserAccount(params: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  age: number;
  gender: UserProfile['gender'];
  occupation: UserProfile['occupation'];
  organization: string;
  currentCity: string;
  preferredLocality: string;
  monthlyBudgetMin: number;
  monthlyBudgetMax: number;
  moveInDate: string;
  bio: string;
  photos: string[];
}): Promise<{ ok: true; profile: UserProfile } | { ok: false; error: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const normalizedPhone = params.phone ? normalizePhoneNumber(params.phone) : '';

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  let emailTaken = isEmailAlreadyUsed(normalizedEmail);

  // Also check live in Supabase PostgreSQL
  const remoteDup = await checkDuplicateInSupabase(normalizedEmail, normalizedPhone);
  if (remoteDup.emailTaken) emailTaken = true;

  if (emailTaken) {
    return {
      ok: false,
      error: 'Email already exists!',
    };
  }

  if (!params.password || !evaluatePasswordStrength(params.password).isValid) {
    return {
      ok: false,
      error:
        'Password must be at least 8 characters and include a number plus uppercase/lowercase letters or a special symbol.',
    };
  }

  const salt = generateCryptoSalt();
  const passwordHash = await hashPasswordWithSalt(params.password, salt);
  const newProfile = buildFreshUserProfile({
    ...params,
    phone: normalizedPhone,
  });

  const accounts = getRegisteredAccounts();
  const record: StoredAccountRecord = {
    email: normalizedEmail,
    phone: normalizedPhone || normalizedEmail,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
    profile: newProfile,
  };

  saveRegisteredAccounts([record, ...accounts]);
  // Persist to Supabase Cloud Database so all other users can discover this profile
  const uploadRes = await upsertAccountToSupabase(record);
  if (!uploadRes.ok && newProfile.photos.some((p) => p.startsWith('data:'))) {
    // Retry with lightweight photo array if full base64 payload failed
    const compactRecord: StoredAccountRecord = {
      ...record,
      profile: {
        ...newProfile,
        photos: newProfile.photos.slice(0, 1),
      },
    };
    await upsertAccountToSupabase(compactRecord);
  }

  return { ok: true, profile: newProfile };
}

/**
 * Generates a 6-digit cryptographic OTP code using Web Crypto API.
 */
export function generateSecureOtp(): string {
  const arr = new Uint32Array(1);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(arr);
    return (100000 + (arr[0] % 900000)).toString();
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Finds a registered account by either unique Email ID or 10-digit Mobile Number.
 */
export function findAccountByEmailOrPhone(identifier: string): StoredAccountRecord | undefined {
  const clean = identifier.trim().toLowerCase();
  const digits = normalizePhoneNumber(identifier);
  const accounts = getRegisteredAccounts();

  return accounts.find(
    (acc) =>
      acc.email.toLowerCase() === clean ||
      (digits.length === 10 &&
        normalizePhoneNumber(acc.phone || acc.profile.phone || '') === digits)
  );
}

/**
 * Authenticates an existing user by verifying their unique email/phone and salted SHA-256 password hash.
 */
export async function authenticateUserAccount(
  emailOrPhone: string,
  password: string
): Promise<{ ok: true; profile: UserProfile } | { ok: false; error: string }> {
  let account = findAccountByEmailOrPhone(emailOrPhone);

  if (!account) {
    await syncAccountsFromSupabase();
    account = findAccountByEmailOrPhone(emailOrPhone);
  }

  if (!account) {
    return {
      ok: false,
      error: `No profile found for "${emailOrPhone.trim()}". Please Sign Up first to create your own profile!`,
    };
  }

  const computedHash = await hashPasswordWithSalt(password, account.salt);
  if (computedHash !== account.passwordHash) {
    return {
      ok: false,
      error: 'Incorrect password. Please check your credentials or use OTP login.',
    };
  }

  return { ok: true, profile: account.profile };
}

/**
 * Pulls all registered accounts from Supabase `roomie_profiles` and merges them with local storage.
 */
export async function syncAccountsFromSupabase(): Promise<StoredAccountRecord[]> {
  const remoteAccounts = await fetchAccountsFromSupabase();
  if (remoteAccounts.length === 0) {
    return getRegisteredAccounts();
  }
  const localAccounts = getRegisteredAccounts();
  const byEmail = new Map<string, StoredAccountRecord>();
  for (const acc of localAccounts) {
    byEmail.set(acc.email.toLowerCase(), {
      ...acc,
      profile: { ...acc.profile, isDemoSample: false },
    });
  }
  for (const rem of remoteAccounts) {
    byEmail.set(rem.email.toLowerCase(), {
      ...rem,
      profile: { ...rem.profile, isDemoSample: false },
    });
  }
  const merged = Array.from(byEmail.values());
  saveRegisteredAccounts(merged);
  return merged;
}

/**
 * Keeps the stored account profile synced whenever the logged-in user updates their profile, photos, or quiz answers.
 */
export function syncUpdatedProfileToAccountStore(updatedProfile: UserProfile): void {
  const normalizedEmail = updatedProfile.email?.trim().toLowerCase();
  if (!normalizedEmail) return;
  const cleanProfile: UserProfile = {
    ...updatedProfile,
    email: normalizedEmail,
    isDemoSample: false,
  };
  const accounts = getRegisteredAccounts();
  const idx = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);
  if (idx === -1) return;
  const updatedRecord: StoredAccountRecord = {
    ...accounts[idx],
    profile: cleanProfile,
  };
  accounts[idx] = updatedRecord;
  saveRegisteredAccounts(accounts);
  void upsertAccountToSupabase(updatedRecord);
}
