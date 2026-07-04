export const MENU_UNAVAILABLE_MESSAGE =
  "Şu an menüye erişilemiyor, lütfen internetinizi kontrol edin.";

export const SUPABASE_CONFIG_MISSING_MESSAGE =
  "Sistem Kurulum Aşamasında (API Keys Missing)";

export function getSupabaseEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseEnv();
  return (
    url.startsWith("http") && Boolean(key.trim()) && !key.includes("your_supabase")
  );
}

export function assertSupabaseConfigured(): { url: string; key: string } {
  if (!isSupabaseConfigured()) {
    throw new Error("SUPABASE_ENV_MISSING");
  }

  const { url, key } = getSupabaseEnv();
  return { url, key };
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}
