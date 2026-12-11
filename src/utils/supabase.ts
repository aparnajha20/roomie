import { createClient } from '@supabase/supabase-js';

const runtimeEnv =
  typeof window !== 'undefined' ? (window as any).__ROOMIE_ENV__ || {} : {};

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || runtimeEnv.VITE_SUPABASE_URL || '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  runtimeEnv.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabasePublishableKey || 'placeholder-key'
);
