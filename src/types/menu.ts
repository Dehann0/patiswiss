export type MainCategory = "YİYECEKLER" | "İÇECEKLER";

export interface MenuItemFields {
  ID: string;
  ANA_KATEGORI: string;
  ALT_KATEGORI: string;
  AD: string;
  FIYAT: string;
  INDIRIMLI_FIYAT: string;
  HAZIRLANMA_SURESI: string;
  ACIKLAMA: string;
  RESIM_URL: string;
  ETIKET: string;
  KALORI: string;
  "ÜRÜN ADI": string;
  "ÜRÜN FOTOĞRAFI": string;
  "FİYAT": string;
  "ANA KATEGORİ": string;
  "ALT KATEGORİ": string;
  "AÇIKLAMASI": string;
  "ETİKET": string;
  "İndirimli Fiyat": string;
  "Hazırlanma Süresi": string;
  "Kalori (Örnek olarak 380 kcal)": string;
  Durum: string;
}

export type MenuItem = MenuItemFields;

export const MAIN_CATEGORIES: MainCategory[] = ["YİYECEKLER", "İÇECEKLER"];

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "KAHVALTI & BRUNCH":
    "Güne taze ve özenle hazırlanmış seçeneklerle başlayın.",
  KAHVALTI: "Güne taze ve özenle hazırlanmış seçeneklerle başlayın.",
  BAŞLANGIÇLAR: "Akdeniz esintili, iştah açıcı başlangıçlar.",
  BASLANGICLAR: "Akdeniz esintili, iştah açıcı başlangıçlar.",
  "ANA YEMEKLER": "Şefimizin özenle hazırladığı ana yemekler.",
  TATLILAR: "Gününüze tatlı bir dokunuş.",
  TATLI: "Gününüze tatlı bir dokunuş.",
  SOĞUK: "Serinletici ve ferahlatıcı seçenekler.",
  SICAK: "Sıcacık ve özenle hazırlanmış içecekler.",
  KAHVELER: "Özenle demlenmiş kahve çeşitleri.",
  KAHVE: "Özenle demlenmiş kahve çeşitleri.",
};

export const TYPEWRITER_PLACEHOLDERS = [
  "Tatlı mı arıyorsunuz?",
  "Sıcak içecekler",
  "Şefin önerisi",
];
