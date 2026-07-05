import { createClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured } from "@/lib/env-config";

export function createAnonSupabaseClient() {
  const { url, key } = assertSupabaseConfigured();

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
