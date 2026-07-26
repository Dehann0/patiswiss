"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { MENU_UNAVAILABLE_MESSAGE } from "@/lib/env-config";
import { createClient } from "@/lib/supabase";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Giris basarisiz. Bilgileri kontrol edin.");
        return;
      }

      toast.success("Hos geldiniz!");
      router.replace(redirect);
      router.refresh();
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(MENU_UNAVAILABLE_MESSAGE);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b10] px-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#4c7a70]/20 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="animate-fade-in relative w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#8fd0c2]">
            QR Menü
          </p>
          <h1 className="mt-3 text-3xl font-bold text-white">
            Admin Giriş Paneli
          </h1>
          <p className="mt-2 text-sm text-white/60">
            Yönetim paneline erişmek için oturum açın.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          suppressHydrationWarning
        >
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">
              E-posta
            </span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <Mail className="h-5 w-5 text-white/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
                placeholder="admin@menusec.com"
                autoComplete="email"
                suppressHydrationWarning
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">
              Sifre
            </span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <Lock className="h-5 w-5 text-white/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-white outline-none placeholder:text-white/30"
                placeholder="********"
                autoComplete="current-password"
                suppressHydrationWarning
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-2xl bg-[#4c7a70] py-3.5 text-sm font-semibold text-white transition hover:bg-[#3f675f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Giris yapiliyor..." : "Guvenli Giris"}
          </button>
        </form>
      </div>
    </div>
  );
}
