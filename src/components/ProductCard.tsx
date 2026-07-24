"use client";

import { Clock, Flame } from "lucide-react";
import type { MenuItem } from "@/types/menu";
import { hasValidDiscount } from "@/lib/category-utils";
import { formatBadgeLabel, getBadgeClasses } from "@/lib/badge-styles";
import {
  formatCaloriesDisplay,
  formatPrepTimeDisplay,
  formatPrice,
  getProductImageUrl,
} from "@/lib/utils";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  item: MenuItem;
  onSelect?: (item: MenuItem) => void;
  primaryColor?: string;
}

export function ProductCard({
  item,
  onSelect,
  primaryColor = "#4A5D4E",
}: ProductCardProps) {
  const badgeClass = getBadgeClasses(item.ETIKET);
  const discounted = hasValidDiscount(item.FIYAT, item.INDIRIMLI_FIYAT);
  const showBadge = Boolean(item.ETIKET?.trim());
  const imgSrc = getProductImageUrl(item["ÜRÜN FOTOĞRAFI"] || item.RESIM_URL);
  const calories = formatCaloriesDisplay(item.KALORI);
  const prepTime = formatPrepTimeDisplay(
    item["Hazırlanma Süresi"] || item.HAZIRLANMA_SURESI,
  );

  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      className="flex w-full gap-3.5 rounded-2xl border border-gray-100/50 bg-white p-3.5 text-left shadow-sm transition hover:shadow-md"
    >
      <ProductImage
        src={imgSrc}
        alt={item["ÜRÜN ADI"] || item.AD || "Ürün"}
        className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28"
        imageClassName="h-full w-full object-cover"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {showBadge ? (
              <span
                className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
              >
                {formatBadgeLabel(item.ETIKET)}
              </span>
            ) : null}
          </div>

          <div className="shrink-0 text-right">
            {discounted ? (
              <div className="flex items-baseline justify-end gap-1.5">
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(item["FİYAT"] || item.FIYAT)}
                </span>
                <span
                  className="text-base font-bold"
                  style={{ color: primaryColor }}
                >
                  {formatPrice(
                    item["İndirimli Fiyat"] || item.INDIRIMLI_FIYAT,
                  )}
                </span>
              </div>
            ) : (
              <span
                className="text-base font-bold"
                style={{ color: primaryColor }}
              >
                {formatPrice(item["FİYAT"] || item.FIYAT)}
              </span>
            )}
          </div>
        </div>

        <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#2D3748]">
          {item["ÜRÜN ADI"] || item.AD}
        </h3>

        {item["AÇIKLAMASI"] || item.ACIKLAMA ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">
            {item["AÇIKLAMASI"] || item.ACIKLAMA}
          </p>
        ) : null}

        {calories || prepTime ? (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-2.5">
            {calories ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600">
                <Flame className="h-3 w-3 text-amber-500" strokeWidth={2} />
                {calories.toLowerCase()}
              </span>
            ) : null}

            {prepTime ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600">
                <Clock
                  className="h-3 w-3"
                  style={{ color: primaryColor }}
                  strokeWidth={2}
                />
                {prepTime.toLowerCase()}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </button>
  );
}
