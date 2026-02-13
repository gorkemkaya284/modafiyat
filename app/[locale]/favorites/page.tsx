"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import { getTranslations } from "@/lib/i18n";

interface OfferItem {
  id: string;
  store: string;
  price: number;
  outboundUrl: string;
}

interface ProductResult {
  id: string;
  slug: string;
  name: string;
  brand?: string;
  image: string | null;
  cheapestOffer: OfferItem | null;
  minPrice: number;
}

const ALERTS_KEY = "modafiyat_alerts";
const FAVORITES_KEY = "modafiyat_favorites";

function loadAlerts(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(ALERTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAlerts(alerts: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

export default function FavoritesPage() {
  const locale = useLocale();
  const t = getTranslations(locale);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<Record<string, boolean>>({});
  const [toasts, setToasts] = useState<Array<{ id: number; text: string }>>([]);
  const [simulating, setSimulating] = useState(false);

  const loadFavorites = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      setFavorites(raw ? JSON.parse(raw) : []);
    } catch {
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
    setAlerts(loadAlerts());
  }, [loadFavorites]);

  const fetchProductsBySlugs = useCallback(
    (slugList: string[]): Promise<ProductResult[]> => {
      if (slugList.length === 0) {
        setProducts([]);
        setLoading(false);
        return Promise.resolve([]);
      }
      setLoading(true);
      return fetch(
        `/api/products/by-slugs?slugs=${encodeURIComponent(slugList.join(","))}`
      )
        .then((res) => res.json())
        .then((data) => {
          const list = data.products ?? [];
          setProducts(list);
          return list;
        })
        .catch(() => {
          setProducts([]);
          return [];
        })
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    if (favorites.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    fetchProductsBySlugs(favorites);
  }, [favorites.join(","), fetchProductsBySlugs]);

  const removeFavorite = (slug: string) => {
    const next = favorites.filter((s) => s !== slug);
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    setProducts((prev) => prev.filter((p) => p.slug !== slug));
    setAlerts((prev) => {
      const nextAlerts = { ...prev };
      delete nextAlerts[slug];
      saveAlerts(nextAlerts);
      return nextAlerts;
    });
  };

  const toggleAlert = (slug: string) => {
    setAlerts((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      saveAlerts(next);
      return next;
    });
  };

  const addToast = (text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const handleSimulatePriceUpdate = async () => {
    if (favorites.length === 0) return;
    const previous = products.map((p) => ({ slug: p.slug, name: p.name, minPrice: p.minPrice }));
    setSimulating(true);
    try {
      const res = await fetch("/api/dev/simulate-price-update", { method: "POST" });
      if (!res.ok) throw new Error("Simulate failed");
      const next = await fetchProductsBySlugs(favorites);
      const bySlug = new Map(next.map((p) => [p.slug, p]));
      for (const { slug, name, minPrice: oldPrice } of previous) {
        const p = bySlug.get(slug);
        if (p && oldPrice > 0 && p.minPrice <= oldPrice * 0.9) {
          addToast(`${t.favorites.priceDropped} ${name}`);
        }
      }
    } catch {
      addToast(locale === "tr" ? "Simülasyon başarısız" : "Simulation failed");
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{t.favorites.title}</h1>
        {process.env.NODE_ENV === "development" && (
          <button
            type="button"
            onClick={handleSimulatePriceUpdate}
            disabled={simulating || favorites.length === 0}
            className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            {simulating ? t.favorites.simulating : t.favorites.simulatePriceUpdate}
          </button>
        )}
      </div>

      {loading && <p className="text-slate-500">{t.favorites.loading}</p>}

      {!loading && favorites.length === 0 && (
        <p className="text-slate-500">{t.favorites.empty}</p>
      )}

      {!loading && favorites.length > 0 && products.length === 0 && (
        <p className="text-slate-500">{t.favorites.loadError}</p>
      )}

      {!loading && products.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="relative flex shrink-0">
                  <Link href={`/${locale}/p/${p.slug}`} className="block aspect-square w-full bg-slate-100">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        —
                      </div>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFavorite(p.slug)}
                    className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-rose-500 shadow hover:bg-white"
                    aria-label={locale === "tr" ? "Favorilerden çıkar" : "Remove from favorites"}
                  >
                    <svg
                      className="h-5 w-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke="currentColor"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {p.brand && (
                    <p className="text-xs font-medium text-slate-500">{p.brand}</p>
                  )}
                  <h2 className="mb-2 line-clamp-2 font-medium text-slate-900">
                    <Link href={`/${locale}/p/${p.slug}`} className="hover:text-primary-600">
                      {p.name}
                    </Link>
                  </h2>
                  <div className="mt-auto space-y-2 text-sm text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-900">
                        {p.minPrice.toFixed(2)} ₺
                      </span>
                      {p.cheapestOffer && (
                        <span className="ml-1">
                          {locale === "tr" ? "şuradan" : "from"} {p.cheapestOffer.store}
                        </span>
                      )}
                    </p>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!!alerts[p.slug]}
                        onChange={() => toggleAlert(p.slug)}
                        className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span>{t.favorites.alertToggle}</span>
                    </label>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
