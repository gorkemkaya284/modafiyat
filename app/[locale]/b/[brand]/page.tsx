import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { datasetProvider } from "@/lib/providers/dataset";
import { BRANDS, getBaseUrl } from "@/lib/seo-constants";
import { locales } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n";

interface PageProps {
  params: Promise<{ locale: string; brand: string }>;
}

function normalizeBrand(param: string): string {
  return decodeURIComponent(param).trim();
}

function brandSlugMatches(a: string, b: string): boolean {
  return a.toLowerCase().replace(/\s+/g, "") === b.toLowerCase().replace(/\s+/g, "");
}

export async function generateStaticParams() {
  const pairs: { locale: string; brand: string }[] = [];
  for (const loc of locales) {
    for (const brand of BRANDS) {
      pairs.push({ locale: loc, brand: encodeURIComponent(brand) });
    }
  }
  return pairs;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, brand: brandParam } = await params;
  const slug = normalizeBrand(brandParam);
  const matched = BRANDS.find((b) => brandSlugMatches(b, slug));
  if (!matched) {
    return { title: "Brand not found" };
  }
  const base = getBaseUrl();
  const url = `${base}/${locale}/b/${encodeURIComponent(matched)}`;
  return {
    title: `${matched} – ModaFiyat`,
    description:
      locale === "tr"
        ? `${matched} ürün fiyatlarını mağazalar arasında karşılaştırın.`
        : `Compare ${matched} product prices across stores.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${matched} – ModaFiyat`,
      url,
      type: "website",
    },
  };
}

export default async function BrandPage({ params }: PageProps) {
  const { locale, brand: brandParam } = await params;
  const slug = normalizeBrand(brandParam);
  const matched = BRANDS.find((b) => brandSlugMatches(b, slug));
  if (!matched) {
    notFound();
  }

  const products = await datasetProvider.searchProducts({
    brand: matched,
    sort: "cheapest",
  });

  const t = getTranslations(locale as "tr" | "en");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{matched}</h1>
        <p className="mt-1 text-slate-600">
          {products.length} {t.brand.productsFound}
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-slate-500">{t.brand.noProducts}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                <Link href={`/${locale}/p/${p.slug}`} className="block aspect-square w-full bg-slate-100">
                  {p.image ? (
                    <img src={p.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">—</div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{p.category}</p>
                  <h2 className="mb-2 line-clamp-2 font-medium text-slate-900">
                    <Link href={`/${locale}/p/${p.slug}`} className="hover:text-primary-600">
                      {p.name}
                    </Link>
                  </h2>
                  <div className="mt-auto">
                    <p className="font-semibold text-slate-900">{p.minPrice.toFixed(2)} ₺</p>
                    {p.cheapestOffer && (
                      <p className="text-sm text-slate-500">
                        {locale === "tr" ? "şuradan" : "from"} {p.cheapestOffer.store}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Link href={`/${locale}`} className="inline-block text-sm font-medium text-primary-600 hover:underline">
        {t.brand.backToSearch}
      </Link>
    </div>
  );
}
