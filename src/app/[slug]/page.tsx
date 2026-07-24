import { unstable_noStore as noStore } from "next/cache";
import { notFound } from "next/navigation";
import { LicenseBlockedScreen } from "@/components/LicenseBlockedScreen";
import { MenuApp } from "@/components/MenuApp";
import { MenuLicenseGate } from "@/components/MenuLicenseGate";
import {
  fetchCategoryBannersServer,
  fetchMenuItemsServer,
} from "@/lib/menu-data-server";
import { fetchSiteLicenseServer } from "@/lib/site-license-server";
import { shouldBlockMenuByLicense } from "@/lib/site-license-utils";
import { loadTenantBySlug } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export default async function TenantMenuPage({ params }: SlugPageProps) {
  noStore();

  const { slug } = await params;
  const license = await fetchSiteLicenseServer();

  if (shouldBlockMenuByLicense(license)) {
    return <LicenseBlockedScreen message={license.warning_message} />;
  }

  const tenant = await loadTenantBySlug(slug);
  if (!tenant) {
    notFound();
  }

  try {
    const [initialItems, initialBanners] = await Promise.all([
      fetchMenuItemsServer(tenant.businessId),
      fetchCategoryBannersServer(tenant.businessId),
    ]);

    return (
      <MenuLicenseGate initialLicense={license}>
        <MenuApp
          tenant={tenant}
          initialItems={initialItems ?? []}
          initialBannersJson={JSON.stringify(initialBanners ?? [])}
        />
      </MenuLicenseGate>
    );
  } catch (error) {
    console.error("Tenant menu page data fetch failed:", error);

    return (
      <MenuLicenseGate initialLicense={license}>
        <MenuApp
          tenant={tenant}
          initialItems={[]}
          initialBannersJson="[]"
          initialLoadFailed
        />
      </MenuLicenseGate>
    );
  }
}
