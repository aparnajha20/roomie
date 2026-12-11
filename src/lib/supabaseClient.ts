import { isSupabaseConfigured, supabase } from '../utils/supabase';
import { PropertyListing, UserProfile } from '../types/roomie';

const env = (import.meta as any).env || {};
const runtimeEnv =
  typeof window !== 'undefined' ? (window as any).__ROOMIE_ENV__ || {} : {};

export const SUPABASE_URL: string =
  env.VITE_SUPABASE_URL || runtimeEnv.VITE_SUPABASE_URL || '';

export { supabase };

export interface SupabaseStatus {
  connected: boolean;
  tablesReady: boolean;
  projectUrl: string;
  errorMessage?: string;
}

/**
 * Prevents any network/Supabase call from hanging the UI indefinitely.
 */
async function withTimeout<T>(promise: Promise<T>, ms = 4000, fallback: T): Promise<T> {
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = window.setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

/**
 * Verifies live connectivity to the configured Supabase project and checks if `roomie_profiles` table exists.
 */
export async function checkSupabaseConnection(): Promise<SupabaseStatus> {
  if (!isSupabaseConfigured) {
    return {
      connected: false,
      tablesReady: false,
      projectUrl: SUPABASE_URL,
      errorMessage: 'Supabase environment variables are not configured.',
    };
  }
  try {
    const { error } = await supabase.from('roomie_profiles').select('id').limit(1);
    if (!error) {
      return {
        connected: true,
        tablesReady: true,
        projectUrl: SUPABASE_URL,
      };
    }
    const msg = error.message || '';
    const isTableMissing =
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      msg.toLowerCase().includes('does not exist') ||
      msg.toLowerCase().includes('could not find the table');

    if (isTableMissing) {
      return {
        connected: true,
        tablesReady: false,
        projectUrl: SUPABASE_URL,
        errorMessage:
          'Connected to Supabase! Run database/supabase_setup.sql in your Supabase SQL Editor to create tables.',
      };
    }

    return {
      connected: true,
      tablesReady: false,
      projectUrl: SUPABASE_URL,
      errorMessage: msg,
    };
  } catch (err: any) {
    return {
      connected: false,
      tablesReady: false,
      projectUrl: SUPABASE_URL,
      errorMessage: err?.message || 'Network error reaching Supabase',
    };
  }
}

/**
 * One-time cleanup of old local test accounts while keeping the user's original account (`aparnajha770@gmail.com`).
 */
export async function clearOldSupabaseAccountsOnce(): Promise<void> {
  const RESET_FLAG = 'roomie_keep_original_v4_done';
  const KEEP_EMAIL = 'aparnajha770@gmail.com';
  try {
    if (localStorage.getItem(RESET_FLAG) === 'true') return;
    localStorage.removeItem('roomie_registered_accounts_v2');
    localStorage.removeItem('roomie_registered_accounts_v1');
    localStorage.removeItem('roomie_platform_state_v1');
    localStorage.removeItem('roomie_pending_signup_draft');
    localStorage.removeItem('roomie_email_confirmed_address');

    // Keep only the original account in clean local account storage
    const rawClean = localStorage.getItem('roomie_accounts_clean_v3');
    if (rawClean) {
      const parsed = JSON.parse(rawClean);
      if (Array.isArray(parsed)) {
        const filtered = parsed.filter(
          (acc: any) => String(acc?.email || '').toLowerCase() === KEEP_EMAIL
        );
        localStorage.setItem('roomie_accounts_clean_v3', JSON.stringify(filtered));
      }
    }

    localStorage.setItem(RESET_FLAG, 'true');
  } catch {
    localStorage.setItem(RESET_FLAG, 'true');
  }
}

/**
 * Checks in Supabase whether an email or phone number is already registered.
 */
export async function checkDuplicateInSupabase(
  email: string,
  phone: string
): Promise<{ emailTaken: boolean; phoneTaken: boolean }> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);

    const query =
      cleanPhone.length === 10
        ? supabase
            .from('roomie_profiles')
            .select('email, phone')
            .or(`email.eq.${cleanEmail},phone.eq.${cleanPhone}`)
        : supabase
            .from('roomie_profiles')
            .select('email, phone')
            .eq('email', cleanEmail);

    const { data, error } = await withTimeout(query as unknown as Promise<any>, 4000, {
      data: null,
      error: { message: 'timeout' },
    });

    if (error || !data) {
      return { emailTaken: false, phoneTaken: false };
    }

    const emailTaken = data.some((r: any) => String(r.email).toLowerCase() === cleanEmail);
    const phoneTaken =
      cleanPhone.length === 10 &&
      data.some((r: any) => String(r.phone).replace(/\D/g, '').slice(-10) === cleanPhone);

    return { emailTaken, phoneTaken };
  } catch {
    return { emailTaken: false, phoneTaken: false };
  }
}

const FAKE_DEMO_IDS = new Set([
  'user-me',
  'user-current',
  'user-rohan',
  'user-ananya',
  'user-kabir',
  'user-meera',
  'user-dev',
  'user-sanya',
]);

function isFakeDemoRow(id: string, email: string): boolean {
  const cleanEmail = email.trim().toLowerCase();
  return (
    FAKE_DEMO_IDS.has(id) ||
    cleanEmail === 'aarav.sharma@roomie.in' ||
    cleanEmail.endsWith('@demo.roomie.in')
  );
}

/**
 * Saves or updates a user account and profile row in Supabase `roomie_profiles`.
 */
export async function upsertAccountToSupabase(record: {
  email: string;
  phone?: string;
  passwordHash: string;
  salt: string;
  profile: UserProfile;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const cleanEmail = record.email.trim().toLowerCase();
    const cleanProfile: UserProfile = {
      ...record.profile,
      email: cleanEmail,
      isDemoSample: false,
    };
    const { error } = await withTimeout(
      supabase.from('roomie_profiles').upsert(
        {
          id: cleanProfile.id,
          email: cleanEmail,
          phone: record.phone ? record.phone.replace(/\D/g, '').slice(-10) || cleanEmail : cleanEmail,
          password_hash: record.passwordHash,
          salt: record.salt,
          full_name: cleanProfile.fullName,
          current_city: cleanProfile.currentCity,
          profile_data: cleanProfile,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      ) as unknown as Promise<any>,
      10000,
      { error: { message: 'Supabase request timed out' } }
    );

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message };
  }
}

/**
 * Fetches all registered user accounts from Supabase `roomie_profiles`.
 */
export async function fetchAccountsFromSupabase(): Promise<
  Array<{
    email: string;
    phone: string;
    passwordHash: string;
    salt: string;
    createdAt: string;
    profile: UserProfile;
  }>
> {
  try {
    const { data, error } = await withTimeout(
      supabase
        .from('roomie_profiles')
        .select('*')
        .order('created_at', { ascending: false }) as unknown as Promise<any>,
      8000,
      { data: null, error: { message: 'timeout' } }
    );

    if (error || !data) return [];

    return data
      .filter((row: any) => {
        if (!row || !row.profile_data || !row.email) return false;
        return !isFakeDemoRow(String(row.id || row.profile_data?.id || ''), String(row.email));
      })
      .map((row: any) => {
        const rawProfile = row.profile_data as UserProfile;
        return {
          email: String(row.email).toLowerCase(),
          phone: String(row.phone || ''),
          passwordHash: String(row.password_hash || ''),
          salt: String(row.salt || ''),
          createdAt: String(row.created_at || new Date().toISOString()),
          profile: {
            ...rawProfile,
            id: String(rawProfile.id || row.id),
            email: String(row.email).toLowerCase(),
            isDemoSample: false,
            accountStatus: rawProfile.accountStatus || 'active',
          },
        };
      });
  } catch {
    return [];
  }
}

/**
 * Saves a flat/room rental listing to Supabase `roomie_properties`.
 */
export async function insertPropertyToSupabase(prop: PropertyListing): Promise<void> {
  try {
    await supabase.from('roomie_properties').upsert(
      {
        id: prop.id,
        host_user_id: prop.hostUserId,
        city: prop.city,
        locality: prop.locality,
        monthly_rent: prop.monthlyRent,
        property_data: prop,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Fallback to localStorage if table not created yet
  }
}

/**
 * Fetches all flat/room rental listings from Supabase `roomie_properties`.
 */
export async function fetchPropertiesFromSupabase(): Promise<PropertyListing[]> {
  try {
    const { data, error } = await supabase
      .from('roomie_properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data
      .filter((r: any) => r && r.property_data)
      .map((r: any) => r.property_data as PropertyListing);
  } catch {
    return [];
  }
}

/**
 * Sends a real OTP to the user's Email Inbox (via Gmail SMTP or Supabase Auth)
 * or Mobile Phone (via Fast2SMS / Twilio or Supabase Phone Auth).
 * Never returns or exposes the OTP code to the browser UI.
 */
export async function sendRealSupabaseOtp(params: {
  channel: 'email' | 'phone';
  email?: string;
  phone?: string;
}): Promise<{ ok: boolean; target: string; error?: string }> {
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const digits = (params.phone || '').replace(/\D/g, '').slice(-10);
  const formattedPhone = `+91${digits}`;

  // 1. Try direct server-side SMTP / SMS gateway first (`/api/otp/send`)
  try {
    const apiRes = await fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: params.channel,
        email: cleanEmail,
        phone: digits,
      }),
    });
    const apiData = await apiRes.json();
    if (apiRes.ok && apiData.ok) {
      return {
        ok: true,
        target: apiData.target || (params.channel === 'email' ? cleanEmail : formattedPhone),
      };
    }
    // If SMTP/SMS credentials were provided in .env but had an auth error, surface it
    if (apiData.code !== 'MISSING_SMTP_CONFIG' && apiData.code !== 'MISSING_SMS_CONFIG' && apiData.error) {
      return {
        ok: false,
        target: params.channel === 'email' ? cleanEmail : formattedPhone,
        error: apiData.error,
      };
    }
  } catch {
    // Fall through to Supabase Auth
  }

  // 2. Fallback to Supabase Auth (`supabase.auth.signInWithOtp`)
  try {
    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?email_verified=1`
        : undefined;

    if (params.channel === 'email') {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: redirectUrl,
        },
      });
      if (error) {
        return {
          ok: false,
          target: cleanEmail,
          error: error.message,
        };
      }
      return { ok: true, target: cleanEmail };
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
        options: {
          shouldCreateUser: true,
        },
      });
      if (error) {
        // If Phone Provider is not enabled in Supabase yet, automatically send via Email if email is provided
        if (
          cleanEmail &&
          cleanEmail.includes('@') &&
          (error.message.toLowerCase().includes('phone') ||
            error.message.toLowerCase().includes('provider'))
        ) {
          const emailFallback = await supabase.auth.signInWithOtp({
            email: cleanEmail,
            options: {
              shouldCreateUser: true,
              emailRedirectTo: redirectUrl,
            },
          });
          if (!emailFallback.error) {
            return {
              ok: true,
              target: `${cleanEmail} (Email fallback — SMS provider not enabled in Supabase)`,
            };
          }
        }
        return {
          ok: false,
          target: formattedPhone,
          error: error.message,
        };
      }
      return { ok: true, target: formattedPhone };
    }
  } catch (err: any) {
    return {
      ok: false,
      target: params.email || params.phone || '',
      error: err?.message || 'Failed to send OTP',
    };
  }
}

/**
 * Verifies the 6-digit OTP sent to the user's real Email or Mobile Phone
 * against either the server-side HMAC store (`/api/otp/verify`) or Supabase Auth (`supabase.auth.verifyOtp`).
 */
export async function verifyRealSupabaseOtp(params: {
  channel: 'email' | 'phone';
  email?: string;
  phone?: string;
  token: string;
}): Promise<{ ok: boolean; error?: string }> {
  const cleanToken = params.token.trim();
  const cleanEmail = (params.email || '').trim().toLowerCase();
  const digits = (params.phone || '').replace(/\D/g, '').slice(-10);

  // 1. Check server-side OTP verification (`/api/otp/verify`)
  try {
    const apiRes = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: params.channel,
        email: cleanEmail,
        phone: digits,
        token: cleanToken,
      }),
    });
    const apiData = await apiRes.json();
    if (apiRes.ok && apiData.ok) {
      return { ok: true };
    }
  } catch {
    // Fall through to Supabase Auth verifyOtp
  }

  // 2. Check Supabase Auth (`supabase.auth.verifyOtp`)
  try {
    if (params.channel === 'email') {
      const resEmail = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      });
      if (!resEmail.error) {
        return { ok: true };
      }
      const resSignup = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'signup',
      });
      if (!resSignup.error) {
        return { ok: true };
      }
      return { ok: false, error: resEmail.error.message || 'Invalid or expired OTP code.' };
    } else {
      const formattedPhone = `+91${digits}`;
      const { error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: cleanToken,
        type: 'sms',
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'OTP verification failed.' };
  }
}
