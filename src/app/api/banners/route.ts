import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env-config";
import { fetchCategoryBannersServer } from "@/lib/menu-data-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json([], {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get("businessId") ?? undefined;

    const banners = await fetchCategoryBannersServer(businessId || undefined);
    return NextResponse.json(banners ?? [], {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("GET /api/banners failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Banner verisi alinamadi.",
      },
      { status: 500 },
    );
  }
}
