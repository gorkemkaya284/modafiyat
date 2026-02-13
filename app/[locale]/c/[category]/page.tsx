import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { datasetProvider } from "@/lib/providers/dataset";
import { CATEGORIES, CATEGORY_LABELS, getBaseUrl } from "@/lib/seo-constants";
import { locales } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n";

interface PageProps {
  params: Promise<{ locale: string; category: string }>;
}

export async function generateStaticParams() {
  const pairs: { locale: string; category: string }[] = [];
  for (const loc of locales) {
    for (const category of CATEGORIES) {
      pairs.push({ locale: loc, category });
    }
  }
  return pairs;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, category } = await params;
  const slug = category.toLowerCase();
  if (!CATEGORIES.includes(slug as (typeof CATEGORIES)[number])) {
    return { title: "Category not found" };
  }
  const t = getTranslations(locale as "tr" | "en");
  const label = (t.categories as Record<string, string>)[slug] ?? CATEGORY_LABELS[slug] ?? slug;
  const base = getBaseUrl();
  const url = `${base}/${locale}/c/${slug}`;
  return {
    title: `${label} – ModaFiyat`,
    description:
      locale === "tr"
        ? `Mağazalar arasında ${label.toLowerCase()} fiyatlarını karşılaştırın.`
        : `Compare ${label.toLowerCase()} prices across stores.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${label} – ModaFiyat`,
      url,
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { locale, category } = await params;
  const slug = category.toLowerCase();
  if (!CATEGORIES.includes(slug as (typeof CATEGORIES)[number])) {
    notFound();
  }

  const products = await datasetProvider.searchProducts({
    category: slug,
    sort: "cheapest",
  });

  const t = getTranslations(locale as "tr" | "en");
  const label = (t.categories as Record<string, string>)[slug] ?? slug;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{label}</h1>
        <p className="mt-1 text-slate-600">
          {products.length} {t.category.productsFound}
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-slate-500">{t.category.noProducts}</p>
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
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{p.brand}</p>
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
        {t.category.backToSearch}
      </Link>
    </div>
  );
}
