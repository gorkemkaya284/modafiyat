"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";
import { getTranslations } from "@/lib/i18n";

const CATEGORY_VALUES = ["", "dresses", "shoes", "bags", "jackets", "tshirts", "jeans"];
const BRAND_VALUES = ["", "Zara", "H&M", "Nike", "Adidas", "Mango", "Pull&Bear", "Stradivarius", "LC Waikiki"];
const GENDER_VALUES = ["", "female", "male", "unisex"];
const SORT_VALUES = ["cheapest", "expensive", "newest"] as const;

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
  brand: string;
  category: string;
  image: string | null;
  minPrice: number;
  cheapestOffer: OfferItem | null;
  allOffers: OfferItem[];
}

const FAVORITES_KEY = "modafiyat_favorites";

function ProductCard({
  p,
  isFav,
  onToggleFav,
  fromLabel,
  addToFavorites,
  removeFromFavorites,
  locale,
}: {
  p: ProductResult;
  isFav: boolean;
  onToggleFav: (slug: string) => void;
  fromLabel: string;
  addToFavorites: string;
  removeFromFavorites: string;
  locale: string;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative flex shrink-0">
        <Link href={`/${locale}/p/${p.slug}`} className="block aspect-square w-full bg-slate-100">
          {p.image ? (
            <img src={p.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              —
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => onToggleFav(p.slug)}
          className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-slate-600 shadow hover:bg-white hover:text-rose-500"
          aria-label={isFav ? removeFromFavorites : addToFavorites}
        >
          <svg
            className="h-5 w-5"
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
              {fromLabel} {p.cheapestOffer.store}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const params = useParams();
  const locale = useLocale();
  const t = getTranslations(locale);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [gender, setGender] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"cheapest" | "expensive" | "newest">("cheapest");
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [trending, setTrending] = useState<ProductResult[]>([]);
  const [bestDeals, setBestDeals] = useState<ProductResult[]>([]);
  const [priceDrops, setPriceDrops] = useState<ProductResult[]>([]);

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
  }, [loadFavorites]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setSearchError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category) params.set("category", category);
      if (brand) params.set("brand", brand);
      if (gender) params.set("gender", gender);
      if (minPrice.trim()) params.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
      if (sort) params.set("sort", sort);
      const res = await fetch(`/api/search?${params.toString()}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setProducts(data.products ?? []);
    } catch {
      setProducts([]);
      setSearchError(t.home.searchError);
    } finally {
      setLoading(false);
    }
  }, [query, category, brand, gender, minPrice, maxPrice, sort, t.home.searchError]);

  useEffect(() => {
    fetchResults();
  }, [category, brand, gender, sort, fetchResults]);

  useEffect(() => {
    const paramsNewest = new URLSearchParams({ sort: "newest" });
    const paramsCheapest = new URLSearchParams({ sort: "cheapest" });
    Promise.all([
      fetch(`/api/search?${paramsNewest}`).then((r) => r.json()),
      fetch(`/api/search?${paramsCheapest}`).then((r) => r.json()),
    ]).then(([newestData, cheapestData]) => {
      const newest = (newestData.products ?? []).slice(0, 8);
      const cheapest = (cheapestData.products ?? []).slice(0, 8);
      const drops = (cheapestData.products ?? []).slice(8, 12);
      setTrending(newest);
      setBestDeals(cheapest);
      setPriceDrops(drops);
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults();
  };

  const toggleFavorite = (slug: string) => {
    const next = favorites.includes(slug)
      ? favorites.filter((s) => s !== slug)
      : [...favorites, slug];
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  const categoryLabels = locale === "tr"
    ? ["Tüm kategoriler", "Elbiseler", "Ayakkabı", "Çantalar", "Ceketler", "Tişörtler", "Pantolon"]
    : ["All categories", "Dresses", "Shoes", "Bags", "Jackets", "T-Shirts", "Jeans"];
  const genderLabels = locale === "tr"
    ? ["Cinsiyet", "Kadın", "Erkek", "Unisex"]
    : ["Gender", "Female", "Male", "Unisex"];
  const sortLabels = [t.home.filters.sortCheapest, t.home.filters.sortExpensive, t.home.filters.sortNewest];

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 px-6 py-10 text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.home.hero}</h1>
        <p className="mt-2 text-slate-300">
          {locale === "tr"
            ? "Mağazalar arasında fiyat karşılaştırın, en uygun fırsatı bulun."
            : "Compare prices across stores and find the best deals."}
        </p>
      </section>

      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          <input
            type="search"
            placeholder={t.home.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label={t.nav.search}
          />
          <button
            type="submit"
            className="rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            {t.home.searchButton}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Category"
          >
            {CATEGORY_VALUES.map((v, i) => (
              <option key={v || "all"} value={v}>
                {categoryLabels[i]}
              </option>
            ))}
          </select>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Brand"
          >
            {BRAND_VALUES.map((v, i) => (
              <option key={v || "all"} value={v}>
                {i === 0 ? t.home.filters.allBrands : v}
              </option>
            ))}
          </select>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Gender"
          >
            {GENDER_VALUES.map((v, i) => (
              <option key={v || "any"} value={v}>
                {genderLabels[i]}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-sm text-slate-600">
            <span className="hidden sm:inline">{t.home.filters.minPrice}</span>
            <input
              type="number"
              min={0}
              step={50}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              aria-label="Min price"
            />
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600">
            <span className="hidden sm:inline">{t.home.filters.maxPrice}</span>
            <input
              type="number"
              min={0}
              step={50}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              aria-label="Max price"
            />
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Sort"
          >
            {SORT_VALUES.map((v, i) => (
              <option key={v} value={v}>
                {sortLabels[i]}
              </option>
            ))}
          </select>
        </div>
      </form>

      {trending.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{t.home.trending}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trending.map((p) => (
              <li key={p.id}>
                <ProductCard
                  p={p}
                  isFav={favorites.includes(p.slug)}
                  onToggleFav={toggleFavorite}
                  fromLabel={t.home.from}
                  addToFavorites={t.home.addToFavorites}
                  removeFromFavorites={t.home.removeFromFavorites}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {bestDeals.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{t.home.bestDeals}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bestDeals.map((p) => (
              <li key={p.id}>
                <ProductCard
                  p={p}
                  isFav={favorites.includes(p.slug)}
                  onToggleFav={toggleFavorite}
                  fromLabel={t.home.from}
                  addToFavorites={t.home.addToFavorites}
                  removeFromFavorites={t.home.removeFromFavorites}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {priceDrops.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{t.home.priceDrops}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {priceDrops.map((p) => (
              <li key={p.id}>
                <ProductCard
                  p={p}
                  isFav={favorites.includes(p.slug)}
                  onToggleFav={toggleFavorite}
                  fromLabel={t.home.from}
                  addToFavorites={t.home.addToFavorites}
                  removeFromFavorites={t.home.removeFromFavorites}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {loading && <p className="text-center text-slate-500">{t.home.loading}</p>}
      {!loading && searchError && (
        <p className="text-center text-amber-700">{searchError}</p>
      )}
      {!loading && !searchError && products.length === 0 && (
        <p className="text-center text-slate-500">{t.home.noResults}</p>
      )}

      {!loading && products.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            {locale === "tr" ? "Arama sonuçları" : "Search results"}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard
                  p={p}
                  isFav={favorites.includes(p.slug)}
                  onToggleFav={toggleFavorite}
                  fromLabel={t.home.from}
                  addToFavorites={t.home.addToFavorites}
                  removeFromFavorites={t.home.removeFromFavorites}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
