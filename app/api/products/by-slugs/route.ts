import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { datasetProvider } from "@/lib/providers/dataset";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  slugs: z.string().min(1),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({ slugs: searchParams.get("slugs") ?? "" });
    if (!parsed.success) {
      return NextResponse.json({ error: "slugs query required" }, { status: 400 });
    }
    const slugs = parsed.data.slugs.split(",").map((s) => s.trim()).filter(Boolean);
    if (slugs.length === 0) {
      return NextResponse.json({ products: [] });
    }

    const provider = datasetProvider;
    const products = await provider.getProductsBySlugs(slugs);

    const withCheapest = products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category,
      image: p.image,
      cheapestOffer: p.cheapestOffer,
      minPrice: p.minPrice,
    }));

    return NextResponse.json({ products: withCheapest });
  } catch (e) {
    console.error("Products by slugs API error:", e);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
