import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9F9F9] px-6">
      <div className="max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
          QR Menu
        </p>
        <h1 className="mt-3 text-2xl font-bold text-neutral-900">
          Menü bulunamadı
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          Bu slug ile kayıtlı aktif bir dükkan yok. QR kodu veya adresi kontrol
          edin.
        </p>
        <Link
          href="/patiswiss"
          className="mt-6 inline-flex rounded-2xl bg-[#4c7a70] px-5 py-3 text-sm font-semibold text-white"
        >
          Patiswiss menüsüne git
        </Link>
      </div>
    </main>
  );
}
