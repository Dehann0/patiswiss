import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured } from "@/lib/env-config";

let browserClient: SupabaseClient | null = null;

export function createClient() {
  const { url, key } = assertSupabaseConfigured();

  if (typeof window === "undefined") {
    return createBrowserClient(url, key);
  }

  if (!browserClient) {
    browserClient = createBrowserClient(url, key, {
      cookies: {
        getAll() {
          if (typeof document === "undefined") return [];

          return document.cookie
            .split("; ")
            .filter(Boolean)
            .map((cookie) => {
              const [name, ...rest] = cookie.split("=");
              return { name, value: decodeURIComponent(rest.join("=")) };
            });
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            const parts = [
              `${name}=${encodeURIComponent(value)}`,
              `path=${options.path ?? "/"}`,
              `SameSite=${options.sameSite ?? "Lax"}`,
            ];

            if (options.maxAge) parts.push(`max-age=${options.maxAge}`);
            if (options.secure) parts.push("Secure");

            document.cookie = parts.join("; ");
          });
        },
      },
    });
  }

  return browserClient;
}

export async function requireAuthSession() {
  try {
    const supabase = createClient();
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      throw new Error(
        "Oturum bulunamadi. Lutfen /login sayfasindan tekrar giris yapin.",
      );
    }

    return { supabase, session };
  } catch (error) {
    console.error("requireAuthSession failed:", error);
    throw error;
  }
}
