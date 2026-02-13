"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import { getTranslations } from "@/lib/i18n";

const FAVORITES_KEY = "modafiyat_favorites";

interface Offer {
  id: string;
  store: string;
  price: number;
  outboundUrl: string;
}

interface SimilarProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  image: string | null;
  minPrice: number;
}

interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  gender: string;
  image: string | null;
  offers: Offer[];
  similarProducts: SimilarProduct[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const locale = useLocale();
  const t = getTranslations(locale);
  const slug = typeof params.slug === "string" ? params.slug : "";
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      setFavorites(raw ? JSON.parse(raw) : []);
    } catch {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setProduct(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message ?? "Failed to load");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const toggleFavorite = () => {
    if (!product) return;
    const next = favorites.includes(product.slug)
      ? favorites.filter((s) => s !== product.slug)
      : [...favorites, product.slug];
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  if (error || (!product && slug)) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-800">
        <p className="font-medium">{t.product.productNotFound}</p>
        <p className="mt-1 text-sm">{error ?? t.product.productRemoved}</p>
        <Link
          href={`/${locale}`}
          className="mt-4 inline-block text-sm font-medium text-primary-600 hover:underline"
        >
          {t.product.backToSearch}
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-12 text-center text-slate-500">
        {t.product.loading}
      </div>
    );
  }

  const minPrice = product.offers.length ? Math.min(...product.offers.map((o) => o.price)) : 0;
  const bestOffer = product.offers.find((o) => o.price === minPrice);
  const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);
  const isFav = favorites.includes(product.slug);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex shrink-0 justify-center sm:w-64">
          <div className="aspect-square w-full max-w-xs overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {product.image ? (
              <img
                src={product.image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                —
              </div>
            )}
          </div>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">{product.brand} · {product.category}</p>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            <button
              type="button"
              onClick={toggleFavorite}
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 hover:text-rose-500"
              aria-label={isFav ? t.home.removeFromFavorites : t.home.addToFavorites}
            >
              <svg
                className="h-6 w-6"
                fill={isFav ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-900">
          {t.product.offersByStore}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-4 py-3 font-medium text-slate-700">{t.product.store}</th>
                <th className="px-4 py-3 font-medium text-slate-700">{t.product.price}</th>
                <th className="px-4 py-3 font-medium text-slate-700">{t.product.action}</th>
              </tr>
            </thead>
            <tbody>
              {sortedOffers.map((offer) => {
                const isBest = bestOffer?.id === offer.id;
                return (
                  <tr
                    key={offer.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      isBest ? "bg-emerald-50/80" : ""
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {offer.store}
                      {isBest && (
                        <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-medium text-white">
                          {t.product.bestDeal}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {offer.price.toFixed(2)} ₺
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`/r/out?offerId=${encodeURIComponent(offer.id)}&url=${encodeURIComponent(offer.outboundUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-700"
                      >
                        {t.product.goToStore}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {product.similarProducts && product.similarProducts.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{t.product.similarProducts}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {product.similarProducts.map((sim) => (
              <li key={sim.id}>
                <Link
                  href={`/${locale}/p/${sim.slug}`}
                  className="block overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="aspect-square w-full bg-slate-100">
                    {sim.image ? (
                      <img
                        src={sim.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400 text-sm">
                        —
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-medium text-slate-500">{sim.brand}</p>
                    <p className="line-clamp-2 text-sm font-medium text-slate-900">{sim.name}</p>
                    <p className="mt-1 font-semibold text-slate-900">{sim.minPrice.toFixed(2)} ₺</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href={`/${locale}`}
        className="inline-block text-sm font-medium text-primary-600 hover:underline"
      >
        {t.product.backToSearch}
      </Link>
    </div>
  );
}
