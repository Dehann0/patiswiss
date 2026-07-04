export function getProductImageUrl(url: string | undefined | null): string {
  if (!url?.trim()) return "/placeholder.png";

  let cleaned = url.trim();

  // Eski Drive/thumbnail boyut sinirlarini kaldir
  cleaned = cleaned.replace(/([?&])sz=w\d+/gi, "");
  cleaned = cleaned.replace(/[?&]$/, "");

  return cleaned;
}

/** Banner: yuksek kalite URL — ek sikistirma yok. */
export function getBannerImageUrl(url: string | undefined | null): string {
  return getProductImageUrl(url);
}

export function normalizeDecimalInput(value: string): string {
  return value.trim().replace(",", ".");
}

export function parseDecimalInput(value: string): number {
  const cleaned = normalizeDecimalInput(value);
  if (!cleaned) return 0;
  return Number.parseFloat(cleaned) || 0;
}

export function extractNumericValue(value: string | null | undefined): string {
  if (!value?.trim()) return "";
  const match = value.match(/\d+/);
  return match?.[0] ?? "";
}

export function formatCaloriesForStorage(value: string): string | null {
  const numeric = value.trim();
  if (!numeric) return null;
  return `${numeric} KCAL`;
}

export function formatPrepTimeForStorage(value: string): string | null {
  const numeric = value.trim();
  if (!numeric) return null;
  return `${numeric} DK`;
}

export function formatCaloriesDisplay(value: string | null | undefined): string {
  if (!value?.trim()) return "";
  const trimmed = value.trim();
  if (/kcal/i.test(trimmed)) return trimmed.toUpperCase();
  const numeric = extractNumericValue(trimmed);
  return numeric ? `${numeric} KCAL` : trimmed;
}

export function formatPrepTimeDisplay(value: string | null | undefined): string {
  if (!value?.trim()) return "";
  const trimmed = value.trim();
  if (/dk/i.test(trimmed)) return trimmed.toUpperCase().replace(/\s+/g, " ");
  const numeric = extractNumericValue(trimmed);
  return numeric ? `${numeric} DK` : trimmed;
}

export function formatPrice(price: string | number): string {
  const value = String(price ?? "");
  if (!value) return "";
  return value.includes("₺") ? value : `${value}₺`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
