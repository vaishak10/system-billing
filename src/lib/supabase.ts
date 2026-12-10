import { createClient } from '@supabase/supabase-js';

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

const supabaseUrl =
  typeof window !== 'undefined'
    ? `${window.location.origin}/supabase`
    : 'http://127.0.0.1:54321';

const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'placeholder-anon-key'
);

export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  error?: string;
}> {
  if (isDemoMode) {
    return { connected: true };
  }

  if (!supabaseAnonKey) {
    return {
      connected: false,
      error: 'Missing VITE_SUPABASE_ANON_KEY in .env',
    };
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        apikey: supabaseAnonKey,
      },
    });

    if (response.ok) {
      return { connected: true };
    }

    return {
      connected: false,
      error: `Supabase responded with status ${response.status}`,
    };
  } catch (err) {
    return {
      connected: false,
      error: err instanceof Error ? err.message : 'Unable to reach Supabase',
    };
  }
}
