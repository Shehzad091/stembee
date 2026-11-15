// LEGACY: a second, older Supabase project. The only thing that still uses it
// is BeeBot (src/hooks/useBeeBot.ts), which calls its `beebot-chat` function.
// Everything else uses src/integrations/supabase/client.ts. Do not add new
// uses of this client; it goes away when BeeBot is moved or removed.
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://lclggkkicajsdfoelqmp.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjbGdna2tpY2Fqc2Rmb2VscW1wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyOTgyMDEsImV4cCI6MjA2Njg3NDIwMX0.e_ipAEHvJrSCDxv80jkCj7YxtzseWOrz_R__WkWJ0A4";


export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
