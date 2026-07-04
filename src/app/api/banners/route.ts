import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env-config";
import { fetchCategoryBannersServer } from "@/lib/menu-data-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json([], {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    const banners = await fetchCategoryBannersServer();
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
