export function getBadgeClasses(label: string): string {
  const key = label.trim().toLocaleUpperCase("tr-TR");

  if (key === "YENİ" || key === "YENI") {
    return "bg-emerald-100 text-emerald-800";
  }

  if (key === "İNDİRİMLİ" || key === "INDIRIMLI" || key === "POPÜLER" || key === "POPULER") {
    return "bg-amber-100 text-amber-800";
  }

  if (
    key.includes("ŞEF") ||
    key.includes("SEF") ||
    key === "ŞEFİN ÖNERİSİ" ||
    key === "SEFIN ONERISI"
  ) {
    return "bg-teal-100 text-teal-800";
  }

  return "bg-gray-100 text-gray-700";
}

export function formatBadgeLabel(label: string): string {
  const key = label.trim().toLocaleUpperCase("tr-TR");

  if (key === "İNDİRİMLİ" || key === "INDIRIMLI") {
    return "Popüler";
  }

  if (key.includes("ŞEF") || key.includes("SEF")) {
    return "Şef Önerisi";
  }

  if (key === "YENİ" || key === "YENI") {
    return "Yeni";
  }

  return label.trim();
}
