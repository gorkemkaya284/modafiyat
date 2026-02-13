import type { MetadataRoute } from "next";
import { datasetProvider } from "@/lib/providers/dataset";
import { CATEGORIES, BRANDS, getBaseUrl } from "@/lib/seo-constants";
import { locales } from "@/lib/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseUrl();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    entries.push({
      url: `${base}/${locale}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    });

    for (const category of CATEGORIES) {
      entries.push({
        url: `${base}/${locale}/c/${category}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const brand of BRANDS) {
      entries.push({
        url: `${base}/${locale}/b/${encodeURIComponent(brand)}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  const products = await datasetProvider.searchProducts({ sort: "cheapest" });
  const topSlugs = products.slice(0, 200).map((p) => p.slug);
  for (const locale of locales) {
    for (const slug of topSlugs) {
      entries.push({
        url: `${base}/${locale}/p/${slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
