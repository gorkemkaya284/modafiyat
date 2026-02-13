import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function GET() {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - SEVEN_DAYS_MS);

    const [totalClicks, totalClicksLast7Days, clicksLast7WithOffers, storeAgg] = await Promise.all([
      prisma.click.count(),
      prisma.click.count({
        where: { createdAt: { gte: sevenDaysAgo } },
      }),
      prisma.click.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        include: { offer: { include: { product: true } } },
      }),
      prisma.click.groupBy({
        by: ["offerId"],
        _count: { id: true },
      }),
    ]);

    const offerIdToStore = await prisma.offer.findMany({
      select: { id: true, store: true },
    });
    const storeMap = new Map(offerIdToStore.map((o) => [o.id, o.store]));

    const storeClicksMap = new Map<string, number>();
    for (const g of storeAgg) {
      const store = storeMap.get(g.offerId) ?? "Unknown";
      storeClicksMap.set(store, (storeClicksMap.get(store) ?? 0) + g._count.id);
    }
    const clicksPerStore = Array.from(storeClicksMap.entries())
      .map(([store, clicks]) => ({ store, clicks }))
      .sort((a, b) => b.clicks - a.clicks);

    const offerClicksMap = new Map<string, { count: number; productName: string; store: string; price: number }>();
    const productClicksMap = new Map<string, { count: number; productName: string; slug: string }>();
    const categoryClicksMap = new Map<string, number>();

    for (const c of clicksLast7WithOffers) {
      const key = c.offerId;
      const existing = offerClicksMap.get(key);
      const productName = c.offer.product.name;
      const store = c.offer.store;
      const price = c.offer.price;
      if (!existing) {
        offerClicksMap.set(key, { count: 1, productName, store, price });
      } else {
        existing.count += 1;
      }

      const productId = c.offer.productId;
      const slug = c.offer.product.slug;
      const prodAgg = productClicksMap.get(productId);
      if (!prodAgg) {
        productClicksMap.set(productId, { count: 1, productName, slug });
      } else {
        prodAgg.count += 1;
      }

      const category = c.offer.product.category;
      categoryClicksMap.set(category, (categoryClicksMap.get(category) ?? 0) + 1);
    }

    const topOffers = Array.from(offerClicksMap.entries())
      .map(([offerId, v]) => ({
        offerId,
        productName: v.productName,
        store: v.store,
        price: v.price,
        clicks: v.count,
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 20);

    const topProductsLast7Days = Array.from(productClicksMap.entries())
      .map(([productId, v]) => ({
        productId,
        productName: v.productName,
        slug: v.slug,
        clicks: v.count,
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 20);

    const clicksPerCategory = Array.from(categoryClicksMap.entries())
      .map(([category, clicks]) => ({ category, clicks }))
      .sort((a, b) => b.clicks - a.clicks);

    return NextResponse.json({
      totalClicks,
      totalClicksLast7Days,
      topOffers,
      topProductsLast7Days,
      clicksPerStore,
      clicksPerCategory,
    });
  } catch (e) {
    console.error("Admin stats API error:", e);
    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }
}
