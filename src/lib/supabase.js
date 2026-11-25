import { createClient } from '@supabase/supabase-js';

// Read Supabase config from Vite environment variables or localStorage override
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('restora_supabase_url') || 'https://demo-restora.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem('restora_supabase_key') || 'demo-anon-key-restora-2026';

export const isSupabaseConfigured = () => {
  return (
    Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) ||
    Boolean(localStorage.getItem('restora_supabase_url') && localStorage.getItem('restora_supabase_key'))
  );
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

