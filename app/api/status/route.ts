import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const mode = (process.env.MONETIZATION_MODE ?? "off").trim().toLowerCase();
  const monetizationMode = mode === "on" ? "on" : "off";

  return NextResponse.json({
    monetizationMode,
  });
}
