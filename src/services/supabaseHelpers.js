import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

export function getSupabaseClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Supabase is not configured. Copy .env.example to .env and add your project URL and public anon key.",
    );
  }

  return supabase;
}

export function throwIfSupabaseError(error) {
  if (error) {
    throw new Error(error.message);
  }
}
