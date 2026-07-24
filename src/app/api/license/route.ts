import { NextResponse } from "next/server";
import { createAnonSupabaseClient } from "@/lib/supabase-anon";
import { isSupabaseConfigured } from "@/lib/env-config";
import { TENANT_LICENSE_BLOCKED_MESSAGE } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Per-tenant license status from restaurant_settings.is_active
 * Query: /api/license?businessId=...
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get("businessId")?.trim();

    if (!businessId) {
      return NextResponse.json(
        { error: "businessId gerekli." },
        { status: 400 },
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        business_id: businessId,
        is_active: true,
        warning_message: "",
      });
    }

    const supabase = createAnonSupabaseClient();
    const { data, error } = await supabase
      .from("restaurant_settings")
      .select("business_id, is_active")
      .eq("business_id", businessId)
      .maybeSingle();

    if (error) {
      console.error("GET /api/license failed:", error.message);
      return NextResponse.json({
        business_id: businessId,
        is_active: true,
        warning_message: "",
      });
    }

    const isActive = data?.is_active !== false;

    return NextResponse.json(
      {
        business_id: businessId,
        is_active: isActive,
        warning_message: isActive ? "" : TENANT_LICENSE_BLOCKED_MESSAGE,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/license failed:", error);
    return NextResponse.json(
      { error: "Lisans bilgisi alinamadi." },
      { status: 500 },
    );
  }
}
