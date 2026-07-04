import { unstable_noStore as noStore } from "next/cache";
import { MenuApp } from "@/components/MenuApp";
import {
  fetchCategoryBannersServer,
  fetchMenuItemsServer,
} from "@/lib/menu-data-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  noStore();

  try {
    const [initialItems, initialBanners] = await Promise.all([
      fetchMenuItemsServer(),
      fetchCategoryBannersServer(),
    ]);

    return (
      <MenuApp
        initialItems={initialItems ?? []}
        initialBannersJson={JSON.stringify(initialBanners ?? [])}
      />
    );
  } catch (error) {
    console.error("Home page data fetch failed:", error);

    return (
      <MenuApp initialItems={[]} initialBannersJson="[]" initialLoadFailed />
    );
  }
}
