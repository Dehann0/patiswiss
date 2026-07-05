import { unstable_noStore as noStore } from "next/cache";
import { LicenseBlockedScreen } from "@/components/LicenseBlockedScreen";
import { MenuApp } from "@/components/MenuApp";
import { MenuLicenseGate } from "@/components/MenuLicenseGate";
import {
  fetchCategoryBannersServer,
  fetchMenuItemsServer,
} from "@/lib/menu-data-server";
import {
  fetchSiteLicenseServer,
} from "@/lib/site-license-server";
import { shouldBlockMenuByLicense } from "@/lib/site-license-utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  noStore();

  const license = await fetchSiteLicenseServer();

  if (shouldBlockMenuByLicense(license)) {
    return <LicenseBlockedScreen message={license.warning_message} />;
  }

  try {
    const [initialItems, initialBanners] = await Promise.all([
      fetchMenuItemsServer(),
      fetchCategoryBannersServer(),
    ]);

    return (
      <MenuLicenseGate initialLicense={license}>
        <MenuApp
          initialItems={initialItems ?? []}
          initialBannersJson={JSON.stringify(initialBanners ?? [])}
        />
      </MenuLicenseGate>
    );
  } catch (error) {
    console.error("Home page data fetch failed:", error);

    return (
      <MenuLicenseGate initialLicense={license}>
        <MenuApp initialItems={[]} initialBannersJson="[]" initialLoadFailed />
      </MenuLicenseGate>
    );
  }
}
