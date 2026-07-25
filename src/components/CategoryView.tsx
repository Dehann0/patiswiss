"use client";

import type { MenuItem } from "@/types/menu";
import { ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";

const DEFAULT_BANNER_DESCRIPTION = "Lezzetli seçeneklerimizi keşfedin.";

interface CategoryBannerProps {
  category: string;
  description: string;
  imageUrl: string;
  productCount: number;
}

export function CategoryBanner({
  category,
  description,
  imageUrl,
  productCount,
}: CategoryBannerProps) {
  const bannerImage =
    imageUrl && imageUrl !== "/placeholder.png" ? imageUrl : "/placeholder.png";

  const displayDescription =
    description.trim() || DEFAULT_BANNER_DESCRIPTION;

  return (
    <section className="relative w-full overflow-hidden bg-neutral-800">
      <div className="relative h-52 w-full sm:h-60">
        {bannerImage !== "/placeholder.png" ? (
          <ProductImage
            src={bannerImage}
            alt={category}
            className="absolute inset-0 h-full w-full"
            imageClassName="h-full w-full object-cover object-center"
            highQuality
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        <div className="absolute bottom-0 left-0 z-10 flex w-full flex-col gap-1 p-6 text-white">
          <h2 className="text-2xl font-bold tracking-wide">{category}</h2>
          <p className="max-w-xl text-xs font-medium text-white/90">
            {displayDescription}
          </p>
          <p className="text-[11px] text-white/70">{productCount} ürün</p>
        </div>
      </div>
    </section>
  );
}

interface ProductListProps {
  items: MenuItem[];
  onProductSelect?: (item: MenuItem) => void;
  primaryColor?: string;
}

export function ProductList({
  items,
  onProductSelect,
  primaryColor,
}: ProductListProps) {
  return (
    <section className="container mx-auto max-w-lg space-y-3 bg-[#F9F9F9] px-4 pb-32 pt-4">
      {items.map((item) => (
        <ProductCard
          key={item.ID}
          item={item}
          onSelect={onProductSelect}
          primaryColor={primaryColor}
        />
      ))}
    </section>
  );
}
