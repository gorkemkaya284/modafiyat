import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { datasetProvider } from "@/lib/providers/dataset";
import { CATEGORIES, CATEGORY_LABELS, getBaseUrl } from "@/lib/seo-constants";

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const slug = category.toLowerCase();
  if (!CATEGORIES.includes(slug as (typeof CATEGORIES)[number])) {
    return { title: "Category not found" };
  }
  const label = CATEGORY_LABELS[slug] ?? slug;
  const base = getBaseUrl();
  const url = `${base}/c/${slug}`;
  return {
    title: `${label} – Compare prices | PricePilot`,
    description: `Compare ${label.toLowerCase()} prices across stores. Find the best deals on fashion ${label.toLowerCase()} from top brands.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${label} – Compare prices | PricePilot`,
      description: `Compare ${label.toLowerCase()} prices across stores. Find the best deals.`,
      url,
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const slug = category.toLowerCase();
  if (!CATEGORIES.includes(slug as (typeof CATEGORIES)[number])) {
    notFound();
  }

  const products = await datasetProvider.searchProducts({
    category: slug,
    sort: "cheapest",
  });

  const label = CATEGORY_LABELS[slug] ?? slug;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{label}</h1>
        <p className="mt-1 text-slate-600">
          Compare prices across stores. {products.length} product{products.length !== 1 ? "s" : ""} found.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-slate-500">No products in this category yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                <Link href={`/p/${p.slug}`} className="block aspect-square w-full bg-slate-100">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      No image
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {p.brand}
                  </p>
                  <h2 className="mb-2 line-clamp-2 font-medium text-slate-900">
                    <Link href={`/p/${p.slug}`} className="hover:text-primary-600">
                      {p.name}
                    </Link>
                  </h2>
                  <div className="mt-auto">
                    <p className="font-semibold text-slate-900">
                      {p.minPrice.toFixed(2)} ₺
                    </p>
                    {p.cheapestOffer && (
                      <p className="text-sm text-slate-500">from {p.cheapestOffer.store}</p>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/"
        className="inline-block text-sm font-medium text-primary-600 hover:underline"
      >
        ← Back to search
      </Link>
    </div>
  );
}
