import type { MainCategory } from "@/types/menu";

export interface Product {
  id: string;
  business_id?: string | null;
  name: string;
  price: number;
  discounted_price: number | null;
  main_category: MainCategory | string;
  sub_category: string;
  description: string;
  image_url: string;
  tag: string | null;
  calories: string | null;
  prep_time: string | null;
  status: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  discounted_price: string;
  main_category: MainCategory;
  sub_category: string;
  description: string;
  tag: string;
  calories: string;
  prep_time: string;
  image_url: string;
  status: boolean;
}

export const PRODUCT_TAGS = ["", "ŞEFİN ÖNERİSİ", "YENİ", "İNDİRİMLİ"] as const;

export const SUB_CATEGORY_SUGGESTIONS = [
  "TATLI",
  "SOĞUK",
  "SICAK",
  "KAHVALTI",
  "BAŞLANGIÇ",
  "ANA YEMEK",
  "KAHVE",
  "MEŞRUBAT",
] as const;
