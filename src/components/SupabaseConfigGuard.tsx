"use client";

import { isSupabaseConfigured, SUPABASE_CONFIG_MISSING_MESSAGE } from "@/lib/env-config";

interface SupabaseConfigGuardProps {
  children: React.ReactNode;
}

export function SupabaseConfigGuard({ children }: SupabaseConfigGuardProps) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F9F9] px-6">
        <div className="max-w-md rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
            Patiswiss Menu
          </p>
          <h1 className="mt-3 text-xl font-bold text-neutral-900">
            {SUPABASE_CONFIG_MISSING_MESSAGE}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Netlify ortam değişkenlerinde{" "}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            ve{" "}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            tanımlı olmalıdır.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
