import { NextRequest, NextResponse } from "next/server";
import { datasetProvider } from "@/lib/providers/dataset";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ error: "Slug required" }, { status: 400 });
    }

    const provider = datasetProvider;
    const product = await provider.getProductBySlug(slug);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (e) {
    console.error("Product API error:", e);
    return NextResponse.json(
      { error: "Failed to load product" },
      { status: 500 }
    );
  }
}
