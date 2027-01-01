import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { authStorage } from './authStorage';

// The publishable key is safe to ship: row-level security decides what it can do.
// Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local to point
// the app at the local stack (`npm run db:start`) instead of the live project.
// A value starting with "/" is a path on this site, for a dev server that proxies
// Supabase (used when previewing the local stack from another device).
const configuredUrl: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_URL = configuredUrl?.startsWith("/")
  ? `${window.location.origin}${configuredUrl}`
  : configuredUrl ?? "https://qisubiofbwwlagzabwuv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_fGfjARNFkPreRlSCGi8a2A_AG3QI7tR";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    // Shared between thestembee.com and learn.thestembee.com; localStorage elsewhere.
    storage: authStorage ?? localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});
