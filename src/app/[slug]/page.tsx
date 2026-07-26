import { unstable_noStore as noStore } from "next/cache";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LicenseBlockedScreen } from "@/components/LicenseBlockedScreen";
import { MenuApp } from "@/components/MenuApp";
import {
  fetchCategoryBannersServer,
  fetchMenuItemsServer,
} from "@/lib/menu-data-server";
import {
  isTenantLicenseActive,
  loadTenantBySlug,
  TENANT_LICENSE_BLOCKED_MESSAGE,
} from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await loadTenantBySlug(slug);
  const name = tenant?.name?.trim();

  return {
    title: name ? `${name} | QR Menü` : "QR Menü",
    description: name ? `${name} dijital menü` : "Dijital QR menü",
  };
}

export default async function TenantMenuPage({ params }: SlugPageProps) {
  noStore();

  const { slug } = await params;
  const tenant = await loadTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  // Tek yetkili: restaurant_settings.is_active
  if (!isTenantLicenseActive(tenant)) {
    return (
      <LicenseBlockedScreen
        businessName={tenant.name}
        message={TENANT_LICENSE_BLOCKED_MESSAGE}
      />
    );
  }

  try {
    const [initialItems, initialBanners] = await Promise.all([
      fetchMenuItemsServer(tenant.businessId),
      fetchCategoryBannersServer(tenant.businessId),
    ]);

    return (
      <MenuApp
        tenant={tenant}
        initialItems={initialItems ?? []}
        initialBannersJson={JSON.stringify(initialBanners ?? [])}
      />
    );
  } catch (error) {
    console.error("Tenant menu page data fetch failed:", error);

    return (
      <MenuApp
        tenant={tenant}
        initialItems={[]}
        initialBannersJson="[]"
        initialLoadFailed
      />
    );
  }
}
