import { NextRequest, NextResponse } from "next/server";
import { datasetProvider } from "@/lib/providers/dataset";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const brand = (searchParams.get("brand") || "").trim();
    const gender = (searchParams.get("gender") || "").trim();
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");
    const sort = (searchParams.get("sort") || "").trim() || undefined;

    const minPrice =
      minPriceRaw != null && minPriceRaw !== ""
        ? Number(minPriceRaw)
        : undefined;
    const maxPrice =
      maxPriceRaw != null && maxPriceRaw !== ""
        ? Number(maxPriceRaw)
        : undefined;

    const validSort =
      sort === "cheapest" || sort === "expensive" || sort === "newest"
        ? sort
        : undefined;

    const results = await datasetProvider.searchProducts({
      query: q || undefined,
      category: category || undefined,
      brand: brand || undefined,
      gender: gender || undefined,
      minPrice: minPrice != null && !Number.isNaN(minPrice) ? minPrice : undefined,
      maxPrice: maxPrice != null && !Number.isNaN(maxPrice) ? maxPrice : undefined,
      sort: validSort,
    });

    return NextResponse.json({
      products: results,
      mode: "dataset",
    });
  } catch (e) {
    console.error("Search API error:", e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
