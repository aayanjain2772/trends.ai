'use client';

import { createBrowserClient } from '@supabase/ssr';
import { hasSupabaseEnv } from '../env';

let browserClient = null;

export function getBrowserSupabaseClient() {
  if (!hasSupabaseEnv()) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }

  return browserClient;
}
