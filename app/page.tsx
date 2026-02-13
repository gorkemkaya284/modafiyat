"use client";

import { useState, useEffect, useCallback } from "react";

const CATEGORIES = [
  { value: "", label: "All categories" },
  { value: "dresses", label: "Dresses" },
  { value: "shoes", label: "Shoes" },
  { value: "bags", label: "Bags" },
  { value: "jackets", label: "Jackets" },
  { value: "tshirts", label: "T-Shirts" },
  { value: "jeans", label: "Jeans" },
];

const BRANDS = [
  { value: "", label: "All brands" },
  { value: "Zara", label: "Zara" },
  { value: "H&M", label: "H&M" },
  { value: "Nike", label: "Nike" },
  { value: "Adidas", label: "Adidas" },
  { value: "Mango", label: "Mango" },
  { value: "Pull&Bear", label: "Pull&Bear" },
  { value: "Stradivarius", label: "Stradivarius" },
  { value: "LC Waikiki", label: "LC Waikiki" },
];

const GENDERS = [
  { value: "", label: "Any gender" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "unisex", label: "Unisex" },
];

const SORT_OPTIONS = [
  { value: "cheapest", label: "Cheapest first" },
  { value: "expensive", label: "Most expensive first" },
  { value: "newest", label: "Newest first" },
];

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

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [gender, setGender] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("cheapest");
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const loadFavorites = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("pricepilot_favorites");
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
      setSearchError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query, category, brand, gender, minPrice, maxPrice, sort]);

  useEffect(() => {
    fetchResults();
  }, [category, brand, gender, sort, fetchResults]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults();
  };

  const toggleFavorite = (slug: string) => {
    const next = favorites.includes(slug)
      ? favorites.filter((s) => s !== slug)
      : [...favorites, slug];
    setFavorites(next);
    localStorage.setItem("pricepilot_favorites", JSON.stringify(next));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          <input
            type="search"
            placeholder="Search by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Search products"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            Search
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Category"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value || "all"} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Brand"
          >
            {BRANDS.map((b) => (
              <option key={b.value || "all"} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Gender"
          >
            {GENDERS.map((g) => (
              <option key={g.value || "any"} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-sm text-slate-600">
            <span className="hidden sm:inline">Min ₺</span>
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
            <span className="hidden sm:inline">Max ₺</span>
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
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Sort"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      {loading && <p className="text-center text-slate-500">Loading...</p>}

      {!loading && searchError && (
        <p className="text-center text-amber-700">{searchError}</p>
      )}

      {!loading && !searchError && products.length === 0 && (
        <p className="text-center text-slate-500">No products found. Try a different search or category.</p>
      )}

      {!loading && products.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const isFav = favorites.includes(p.slug);
            return (
              <li key={p.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <div className="relative flex shrink-0">
                    <a href={`/p/${p.slug}`} className="block aspect-square w-full bg-slate-100">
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
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(p.slug)}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-slate-600 shadow hover:bg-white hover:text-rose-500"
                      aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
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
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {p.brand}
                    </p>
                    <h2 className="mb-2 line-clamp-2 font-medium text-slate-900">
                      <a href={`/p/${p.slug}`} className="hover:text-primary-600">
                        {p.name}
                      </a>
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
            );
          })}
        </ul>
      )}
    </div>
  );
}
