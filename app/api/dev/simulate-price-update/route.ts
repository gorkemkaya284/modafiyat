import { NextResponse } from "next/server";
import { simulatePriceUpdate } from "@/lib/providers/dataset";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    simulatePriceUpdate();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Simulate price update error:", e);
    return NextResponse.json(
      { error: "Simulation failed" },
      { status: 500 }
    );
  }
}
