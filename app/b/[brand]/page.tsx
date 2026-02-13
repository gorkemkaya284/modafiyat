import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { datasetProvider } from "@/lib/providers/dataset";
import { BRANDS, getBaseUrl } from "@/lib/seo-constants";

interface PageProps {
  params: Promise<{ brand: string }>;
}

function normalizeBrand(param: string): string {
  return decodeURIComponent(param).trim();
}

function brandSlugMatches(a: string, b: string): boolean {
  return a.toLowerCase().replace(/\s+/g, "") === b.toLowerCase().replace(/\s+/g, "");
}

export async function generateStaticParams() {
  return BRANDS.map((brand) => ({ brand: encodeURIComponent(brand) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brand: brandParam } = await params;
  const slug = normalizeBrand(brandParam);
  const matched = BRANDS.find((b) => brandSlugMatches(b, slug));
  if (!matched) {
    return { title: "Brand not found" };
  }
  const base = getBaseUrl();
  const url = `${base}/b/${encodeURIComponent(matched)}`;
  return {
    title: `${matched} – Compare prices | PricePilot`,
    description: `Compare ${matched} product prices across stores. Find the best deals on ${matched} fashion.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${matched} – Compare prices | PricePilot`,
      description: `Compare ${matched} product prices across stores. Find the best deals.`,
      url,
      type: "website",
    },
  };
}

export default async function BrandPage({ params }: PageProps) {
  const { brand: brandParam } = await params;
  const slug = normalizeBrand(brandParam);
  const matched = BRANDS.find((b) => brandSlugMatches(b, slug));
  if (!matched) {
    notFound();
  }

  const products = await datasetProvider.searchProducts({
    brand: matched,
    sort: "cheapest",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{matched}</h1>
        <p className="mt-1 text-slate-600">
          Compare prices across stores. {products.length} product{products.length !== 1 ? "s" : ""} found.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-slate-500">No products for this brand yet.</p>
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
                    {p.category}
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
