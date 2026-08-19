"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { MainCategory, MenuItem } from "@/types/menu";
import {
  matchesMainCategory,
  matchesSubCategory,
  normalizeCategoryKey,
} from "@/lib/category-utils";
import { MENU_UNAVAILABLE_MESSAGE } from "@/lib/env-config";
import { fetchMenuItems } from "@/lib/menu-data";
import { themeVars } from "@/lib/tenant";
import { getBannerImageUrl } from "@/lib/utils";
import type { PublicCategoryBanner } from "@/types/banner";
import type { TenantContext } from "@/types/tenant";
import { Logo } from "./Logo";
import { BottomNav } from "./BottomNav";
import { CategoryTabs } from "./CategoryTabs";
import { CategoryBanner, ProductList } from "./CategoryView";
import { InfoModal } from "./InfoModal";
import { LandingScreen } from "./LandingScreen";
import { ProductDetailModal } from "./ProductDetailModal";
import { SearchModal } from "./SearchModal";
import {
  LandingSkeleton,
  MenuViewSkeleton,
} from "./skeletons/MenuSkeletons";

interface MenuAppProps {
  tenant: TenantContext;
  initialItems?: MenuItem[];
  initialBannersJson?: string;
  initialLoadFailed?: boolean;
}

function parseBanners(json: string | undefined): PublicCategoryBanner[] {
  if (!json) return [];

  try {
    const parsed = JSON.parse(json) as PublicCategoryBanner[];
    if (!Array.isArray(parsed)) return [];

    return parsed.map((banner) => ({
      category_name: String(banner?.category_name ?? "").trim(),
      image_url: String(banner?.image_url ?? "").trim(),
      description: String(banner?.description ?? "").trim(),
    }));
  } catch (error) {
    console.error("parseBanners failed:", error);
    return [];
  }
}

async function loadBannersFromApi(
  businessId: string,
): Promise<PublicCategoryBanner[]> {
  try {
    const response = await fetch(
      `/api/banners?businessId=${encodeURIComponent(businessId)}&t=${Date.now()}`,
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error("Banner API basarisiz.");
    }

    const data = (await response.json()) as PublicCategoryBanner[];
    return parseBanners(JSON.stringify(data));
  } catch (error) {
    console.error("loadBannersFromApi failed:", error);
    throw error;
  }
}

export function MenuApp({
  tenant,
  initialItems = [],
  initialBannersJson = "[]",
  initialLoadFailed = false,
}: MenuAppProps) {
  const serverBanners = useMemo(
    () => parseBanners(initialBannersJson),
    [initialBannersJson],
  );

  const hasInitialData =
    (initialItems?.length ?? 0) > 0 || (serverBanners?.length ?? 0) > 0;

  const [items, setItems] = useState<MenuItem[]>(initialItems ?? []);
  const [categoryBanners, setCategoryBanners] =
    useState<PublicCategoryBanner[]>(serverBanners);
  const [loading, setLoading] = useState(!hasInitialData);
  const [dataReady, setDataReady] = useState(hasInitialData);
  const [view, setView] = useState<"landing" | "menu">("landing");
  const [mainCategory, setMainCategory] = useState<MainCategory>("YİYECEKLER");
  const [activeSubCategory, setActiveSubCategory] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  const cssVars = useMemo(
    () => themeVars(tenant.primaryColor, tenant.secondaryColor),
    [tenant.primaryColor, tenant.secondaryColor],
  );

  useEffect(() => {
    if (initialLoadFailed) {
      toast.error(MENU_UNAVAILABLE_MESSAGE);
    }
  }, [initialLoadFailed]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      let loadFailed = initialLoadFailed;
      const needsProducts = (initialItems?.length ?? 0) === 0;
      const needsBanners = (serverBanners?.length ?? 0) === 0;

      // SSR verisi varsa gereksiz client fetch yapma
      if (!needsProducts && !needsBanners) {
        if (!cancelled) {
          setLoading(false);
          setDataReady(true);
        }
        return;
      }

      try {
        const requests: Promise<void>[] = [];

        if (needsProducts) {
          requests.push(
            fetchMenuItems(tenant.businessId)
              .then((menuItems) => {
                if (!cancelled) setItems(menuItems ?? []);
              })
              .catch((error) => {
                console.error("Client menu fetch failed:", error);
                loadFailed = true;
              }),
          );
        }

        if (needsBanners) {
          requests.push(
            loadBannersFromApi(tenant.businessId)
              .then((banners) => {
                if (!cancelled && (banners?.length ?? 0) > 0) {
                  setCategoryBanners(banners);
                }
              })
              .catch(() => {
                const fallbackBanners = parseBanners(initialBannersJson);
                if (!cancelled && (fallbackBanners?.length ?? 0) > 0) {
                  setCategoryBanners(fallbackBanners);
                } else {
                  loadFailed = true;
                }
              }),
          );
        }

        if (requests.length > 0) {
          await Promise.all(requests);
        }
      } catch (error) {
        console.error("MenuApp loadData failed:", error);
        loadFailed = true;
      } finally {
        if (!cancelled) {
          if (loadFailed && !initialLoadFailed) {
            toast.error(MENU_UNAVAILABLE_MESSAGE);
          }
          setLoading(false);
          setDataReady(true);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [
    initialItems?.length,
    serverBanners?.length,
    initialBannersJson,
    initialLoadFailed,
    tenant.businessId,
  ]);

  const subCategories = useMemo(() => {
    const categories = (items ?? [])
      .filter((item) => matchesMainCategory(item.ANA_KATEGORI, mainCategory))
      .map((item) => item.ALT_KATEGORI)
      .filter(Boolean);

    return [...new Set(categories)];
  }, [items, mainCategory]);

  useEffect(() => {
    if ((subCategories?.length ?? 0) === 0) {
      setActiveSubCategory("");
      return;
    }

    if (
      !subCategories.some((tab) => matchesSubCategory(tab, activeSubCategory))
    ) {
      setActiveSubCategory(subCategories[0] ?? "");
    }
  }, [subCategories, activeSubCategory]);

  const filteredItems = useMemo(
    () =>
      (items ?? []).filter(
        (item) =>
          matchesMainCategory(item.ANA_KATEGORI, mainCategory) &&
          matchesSubCategory(item.ALT_KATEGORI, activeSubCategory),
      ),
    [items, mainCategory, activeSubCategory],
  );

  const activeBannerData = useMemo(() => {
    const key = normalizeCategoryKey(activeSubCategory);
    const banner = categoryBanners?.find(
      (row) => normalizeCategoryKey(row.category_name) === key,
    );

    const fallbackImage = getBannerImageUrl(
      filteredItems[0]?.["ÜRÜN FOTOĞRAFI"] || filteredItems[0]?.RESIM_URL,
    );

    return {
      description: banner?.description ?? "",
      imageUrl: banner?.image_url
        ? getBannerImageUrl(banner.image_url)
        : fallbackImage,
    };
  }, [categoryBanners, activeSubCategory, filteredItems]);

  const handleCategorySelect = (category: MainCategory) => {
    setMainCategory(category);
    setView("menu");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMenuClick = () => {
    setView("landing");
    setSearchOpen(false);
    setInfoOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackClick = () => {
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showMenuSkeleton = view === "menu" && (loading || !dataReady);
  const showLandingSkeleton = view === "landing" && loading && !dataReady;

  return (
    <div className="min-h-screen bg-neutral-200">
      <main
        className="relative mx-auto min-h-screen w-full max-w-lg overflow-x-hidden bg-[#F9F9F9] shadow-2xl"
        style={cssVars}
      >
        {showLandingSkeleton ? (
          <LandingSkeleton />
        ) : view === "landing" ? (
          <div className={dataReady ? "animate-fade-in" : undefined}>
            <LandingScreen
              tenant={tenant}
              onCategorySelect={handleCategorySelect}
            />
          </div>
        ) : showMenuSkeleton ? (
          <section className="min-h-screen bg-[#F9F9F9] pb-32">
            <div
              className="w-full"
              style={{ backgroundColor: tenant.primaryColor }}
            >
              <div className="container mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-5">
                <Logo
                  variant="header"
                  name={tenant.name}
                  logoUrl={tenant.logoUrl}
                  primaryColor={tenant.primaryColor}
                />
                <button
                  type="button"
                  onClick={handleBackClick}
                  className="flex h-10 w-10 items-center justify-center text-2xl leading-none text-white transition hover:opacity-80"
                  aria-label="Ana menüye dön"
                >
                  ‹
                </button>
              </div>
            </div>
            <MenuViewSkeleton />
          </section>
        ) : (
          <section
            className={`min-h-screen bg-[#F9F9F9] pb-32 ${dataReady ? "animate-fade-in" : ""}`}
          >
            <div
              className="w-full"
              style={{ backgroundColor: tenant.primaryColor }}
            >
              <div className="container mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-5">
                <Logo
                  variant="header"
                  name={tenant.name}
                  logoUrl={tenant.logoUrl}
                  primaryColor={tenant.primaryColor}
                />
                <button
                  type="button"
                  onClick={handleBackClick}
                  className="flex h-10 w-10 items-center justify-center text-2xl leading-none text-white transition hover:opacity-80"
                  aria-label="Ana menüye dön"
                >
                  ‹
                </button>
              </div>
            </div>

            <div className="container mx-auto max-w-lg px-0">
              <CategoryTabs
                tabs={subCategories ?? []}
                activeTab={activeSubCategory}
                onTabChange={setActiveSubCategory}
                primaryColor={tenant.primaryColor}
              />

              {activeSubCategory ? (
                <>
                  <CategoryBanner
                    key={activeSubCategory}
                    category={activeSubCategory}
                    description={activeBannerData.description}
                    imageUrl={activeBannerData.imageUrl}
                    productCount={filteredItems?.length ?? 0}
                  />
                  <ProductList
                    items={filteredItems ?? []}
                    onProductSelect={setSelectedProduct}
                    primaryColor={tenant.primaryColor}
                  />
                </>
              ) : null}
            </div>
          </section>
        )}

        <BottomNav
          primaryColor={tenant.primaryColor}
          onInfoClick={() => setInfoOpen(true)}
          onSearchClick={() => setSearchOpen(true)}
          onMenuClick={handleMenuClick}
        />

        <SearchModal
          isOpen={searchOpen}
          items={items ?? []}
          onClose={() => setSearchOpen(false)}
          onProductSelect={(item) => {
            setSearchOpen(false);
            setSelectedProduct(item);
          }}
        />

        <ProductDetailModal
          item={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />

        <InfoModal
          isOpen={infoOpen}
          tenant={tenant}
          onClose={() => setInfoOpen(false)}
        />
      </main>
    </div>
  );
}
