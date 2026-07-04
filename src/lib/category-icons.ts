import { Coffee, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { MainCategory } from "@/types/menu";

export const CATEGORY_ICONS: Record<MainCategory, LucideIcon> = {
  YİYECEKLER: UtensilsCrossed,
  İÇECEKLER: Coffee,
};
