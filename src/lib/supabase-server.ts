import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { assertSupabaseConfigured } from "@/lib/env-config";

export async function createServerSupabaseClient() {
  try {
    const { url, key } = assertSupabaseConfigured();
    const cookieStore = await cookies();

    return createServerClient(url, key, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Component'te set edilemeyebilir; middleware halleder.
          }
        },
      },
    });
  } catch (error) {
    console.error("createServerSupabaseClient failed:", error);
    throw error;
  }
}
