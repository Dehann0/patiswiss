import { NextResponse } from "next/server";
import { fetchSiteLicenseServer } from "@/lib/site-license-server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const license = await fetchSiteLicenseServer();

    return NextResponse.json(license, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("GET /api/license failed:", error);
    return NextResponse.json(
      { error: "Lisans bilgisi alinamadi." },
      { status: 500 },
    );
  }
}
