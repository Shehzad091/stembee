
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://lclggkkicajsdfoelqmp.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjbGdna2tpY2Fqc2Rmb2VscW1wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyOTgyMDEsImV4cCI6MjA2Njg3NDIwMX0.e_ipAEHvJrSCDxv80jkCj7YxtzseWOrz_R__WkWJ0A4";

console.log('Supabase client initialized successfully');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
