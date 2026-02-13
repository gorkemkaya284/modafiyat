import { NextRequest, NextResponse } from "next/server";
import { datasetProvider } from "@/lib/providers/dataset";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: "Slug required" }, { status: 400 });
    }

    const similar = await datasetProvider.getSimilarProducts(slug);
    return NextResponse.json({ similar });
  } catch (e) {
    console.error("Similar products API error:", e);
    return NextResponse.json(
      { error: "Failed to load similar products" },
      { status: 500 }
    );
  }
}
