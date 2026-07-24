interface LicenseBlockedScreenProps {
  message?: string;
  businessName?: string;
}

const DEFAULT_MESSAGE =
  "İşletme Hizmet Dışı - Bu restoranın QR menü lisansı pasife alınmıştır.";

export function LicenseBlockedScreen({
  message = DEFAULT_MESSAGE,
  businessName = "QR Menü",
}: LicenseBlockedScreenProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b10] px-6 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#4c7a70]/20 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl backdrop-blur-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#8fd0c2]">
          {businessName}
        </p>

        <div className="mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#4c7a70]/40 bg-[#4c7a70]/15">
          <span className="text-2xl font-bold text-[#8fd0c2]">!</span>
        </div>

        <h1 className="mt-6 text-2xl font-bold text-white">
          İşletme Hizmet Dışı
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-white/70">{message}</p>

        <a
          href="tel:05446988842"
          className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-[#4c7a70] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#3f675f]"
        >
          Eniac Bilişim ile İletişime Geç
        </a>
      </div>
    </main>
  );
}
