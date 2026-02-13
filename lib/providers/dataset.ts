import type {
  ProductProvider,
  ProductSearchResult,
  ProductDetail,
  OfferResult,
  SimilarProductResult,
  SearchParams,
  SortOption,
} from "./types";

const BRANDS = [
  "Zara",
  "H&M",
  "Nike",
  "Adidas",
  "Mango",
  "Pull&Bear",
  "Stradivarius",
  "LC Waikiki",
] as const;

const CATEGORY_PRICE: Record<string, { min: number; max: number }> = {
  dresses: { min: 400, max: 2500 },
  shoes: { min: 600, max: 3500 },
  bags: { min: 500, max: 3000 },
  jackets: { min: 800, max: 4000 },
  tshirts: { min: 150, max: 800 },
  jeans: { min: 500, max: 2000 },
};

const UNSPLASH_BY_CATEGORY: Record<string, string> = {
  dresses:
    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80",
  shoes:
    "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&q=80",
  bags:
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80",
  jackets:
    "https://images.unsplash.com/photo-1551028719-00167c16d8bc?w=400&q=80",
  tshirts:
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80",
  jeans:
    "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&q=80",
};

interface SeededProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  gender: string;
  image: string | null;
  color?: string | null;
  material?: string | null;
  style?: string | null;
  createdAt: number;
}

interface SeededOffer {
  id: string;
  productId: string;
  store: string;
  price: number;
  outboundUrl: string;
  discountPercent?: number | null;
  deliveryTime?: string | null;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Build realistic catalog: [Brand] [Color] [Category] [Style], 2-3 offers per product
const STORES = ["Zara", "H&M", "Trendyol", "LC Waikiki", "Mango", "Nike", "Adidas"] as const;

function seededRng(seed: number): () => number {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

let _offerId = 0;
function makeOffers(
  productId: string,
  slug: string,
  basePrice: number,
  count: 2 | 3,
  rng: () => number
): SeededOffer[] {
  const out: SeededOffer[] = [];
  const stores = [...STORES].sort(() => rng() - 0.5).slice(0, count);
  for (const store of stores) {
    const variation = 0.85 + rng() * 0.3;
    const price = Math.round(basePrice * variation * 100) / 100;
    _offerId += 1;
    out.push({
      id: `o${_offerId}`,
      productId,
      store,
      price,
      outboundUrl: `https://example.com/?store=${encodeURIComponent(store)}&product=${slug}`,
      deliveryTime: "1-3 business days",
    });
  }
  return out;
}

const DATASET_SEED = 42;
const rng = seededRng(DATASET_SEED);
const now = Date.now();
const day = 24 * 60 * 60 * 1000;

const productSpecs: Array<{
  name: string;
  category: string;
  brand: string;
  gender: string;
  color: string;
  style: string;
  createdAtOffset?: number;
}> = [
  { name: "Zara Black Midi Dress Casual", category: "dresses", brand: "Zara", gender: "female", color: "Black", style: "Casual" },
  { name: "H&M Navy Maxi Dress Bohemian", category: "dresses", brand: "H&M", gender: "female", color: "Navy", style: "Bohemian" },
  { name: "Mango Red Wrap Dress Elegant", category: "dresses", brand: "Mango", gender: "female", color: "Red", style: "Elegant" },
  { name: "Zara White Summer Dress Minimal", category: "dresses", brand: "Zara", gender: "female", color: "White", style: "Minimal" },
  { name: "LC Waikiki Blue Casual Dress", category: "dresses", brand: "LC Waikiki", gender: "female", color: "Blue", style: "Casual" },
  { name: "Stradivarius Black Evening Dress", category: "dresses", brand: "Stradivarius", gender: "female", color: "Black", style: "Evening" },
  { name: "Nike White Running Shoes Sport", category: "shoes", brand: "Nike", gender: "unisex", color: "White", style: "Sport" },
  { name: "Adidas Black Sneakers Casual", category: "shoes", brand: "Adidas", gender: "unisex", color: "Black", style: "Casual" },
  { name: "Zara Brown Ankle Boots Classic", category: "shoes", brand: "Zara", gender: "unisex", color: "Brown", style: "Classic" },
  { name: "Mango Black Heels Elegant", category: "shoes", brand: "Mango", gender: "female", color: "Black", style: "Elegant" },
  { name: "H&M White Canvas Shoes Minimal", category: "shoes", brand: "H&M", gender: "unisex", color: "White", style: "Minimal" },
  { name: "Pull&Bear Brown Loafers Classic", category: "shoes", brand: "Pull&Bear", gender: "unisex", color: "Brown", style: "Classic" },
  { name: "Zara Black Leather Bag Classic", category: "bags", brand: "Zara", gender: "unisex", color: "Black", style: "Classic" },
  { name: "H&M Beige Tote Bag Casual", category: "bags", brand: "H&M", gender: "unisex", color: "Beige", style: "Casual" },
  { name: "Mango Brown Crossbody Bag Minimal", category: "bags", brand: "Mango", gender: "female", color: "Brown", style: "Minimal" },
  { name: "LC Waikiki Black Backpack Sport", category: "bags", brand: "LC Waikiki", gender: "unisex", color: "Black", style: "Sport" },
  { name: "Zara Blue Denim Jacket Casual", category: "jackets", brand: "Zara", gender: "unisex", color: "Blue", style: "Casual" },
  { name: "LC Waikiki Black Bomber Jacket Sport", category: "jackets", brand: "LC Waikiki", gender: "unisex", color: "Black", style: "Sport" },
  { name: "H&M Brown Leather Jacket Classic", category: "jackets", brand: "H&M", gender: "unisex", color: "Brown", style: "Classic" },
  { name: "Mango Navy Blazer Jacket Elegant", category: "jackets", brand: "Mango", gender: "female", color: "Navy", style: "Elegant" },
  { name: "Nike Black Windbreaker Jacket Sport", category: "jackets", brand: "Nike", gender: "unisex", color: "Black", style: "Sport" },
  { name: "Zara White Cotton T-Shirt Minimal", category: "tshirts", brand: "Zara", gender: "unisex", color: "White", style: "Minimal" },
  { name: "H&M Black Basic T-Shirt Casual", category: "tshirts", brand: "H&M", gender: "unisex", color: "Black", style: "Casual" },
  { name: "Nike Blue Sports T-Shirt Sport", category: "tshirts", brand: "Nike", gender: "unisex", color: "Blue", style: "Sport" },
  { name: "Adidas White Logo T-Shirt Casual", category: "tshirts", brand: "Adidas", gender: "unisex", color: "White", style: "Casual" },
  { name: "Pull&Bear Grey Oversized T-Shirt Minimal", category: "tshirts", brand: "Pull&Bear", gender: "unisex", color: "Grey", style: "Minimal" },
  { name: "Zara Blue Slim Jeans Casual", category: "jeans", brand: "Zara", gender: "unisex", color: "Blue", style: "Casual" },
  { name: "H&M Black Skinny Jeans Minimal", category: "jeans", brand: "H&M", gender: "unisex", color: "Black", style: "Minimal" },
  { name: "LC Waikiki Blue Straight Jeans Classic", category: "jeans", brand: "LC Waikiki", gender: "unisex", color: "Blue", style: "Classic" },
  { name: "Mango Light Blue High Waist Jeans", category: "jeans", brand: "Mango", gender: "female", color: "Light Blue", style: "High Waist" },
];

const seededProducts: SeededProduct[] = [];
const seededOffers: SeededOffer[] = [];

for (let i = 0; i < productSpecs.length; i++) {
  const s = productSpecs[i];
  const range = CATEGORY_PRICE[s.category];
  const basePrice =
    range.min + rng() * (range.max - range.min);
  const id = String(i + 1);
  const slug = (slugify(s.name) || `product`) + `-${id}`;
  const image = UNSPLASH_BY_CATEGORY[s.category] ?? null;
  seededProducts.push({
    id,
    slug,
    name: s.name,
    category: s.category,
    brand: s.brand,
    gender: s.gender,
    image,
    color: s.color,
    material: null,
    style: s.style,
    createdAt: now - (productSpecs.length - i) * day,
  });
  const offers = makeOffers(id, slug, basePrice, i % 2 === 0 ? 2 : 3, rng);
  seededOffers.push(...offers);
}

function mapOffer(o: SeededOffer): OfferResult {
  return {
    id: o.id,
    store: o.store,
    price: o.price,
    outboundUrl: o.outboundUrl,
    discountPercent: o.discountPercent ?? null,
    deliveryTime: o.deliveryTime ?? null,
  };
}

function buildSearchResult(
  p: SeededProduct,
  offers: SeededOffer[]
): ProductSearchResult {
  const minPrice = offers.length ? Math.min(...offers.map((o) => o.price)) : 0;
  const cheapestOffer = offers.length
    ? offers.reduce((a, b) => (a.price <= b.price ? a : b))
    : null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    brand: p.brand,
    gender: p.gender,
    image: p.image,
    color: p.color ?? null,
    material: p.material ?? null,
    style: p.style ?? null,
    minPrice,
    cheapestOffer: cheapestOffer ? mapOffer(cheapestOffer) : null,
    allOffers: offers.map(mapOffer),
  };
}

function fuzzyMatchName(query: string, name: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const n = name.toLowerCase();
  return n.includes(q);
}

function applySort(
  results: ProductSearchResult[],
  products: SeededProduct[],
  sort: SortOption | undefined
): void {
  const order = sort || "cheapest";
  if (order === "cheapest") {
    results.sort((a, b) => a.minPrice - b.minPrice);
  } else if (order === "expensive") {
    results.sort((a, b) => b.minPrice - a.minPrice);
  } else {
    const byId = new Map(products.map((p) => [p.id, p]));
    results.sort((a, b) => {
      const tA = byId.get(a.id)?.createdAt ?? 0;
      const tB = byId.get(b.id)?.createdAt ?? 0;
      return tB - tA;
    });
  }
}

export function simulatePriceUpdate(): void {
  for (const o of seededOffers) {
    const factor = 0.85 + Math.random() * 0.3;
    o.price = Math.round(o.price * factor * 100) / 100;
  }
}

export const datasetProvider: ProductProvider = {
  async searchProducts(params: SearchParams): Promise<ProductSearchResult[]> {
    const query = (params.query || "").trim().toLowerCase();
    const category = (params.category || "").trim().toLowerCase();
    const brand = (params.brand || "").trim().toLowerCase();
    const gender = (params.gender || "").trim().toLowerCase();
    const minPriceParam = params.minPrice;
    const maxPriceParam = params.maxPrice;
    const sort = params.sort;

    let filtered = seededProducts;

    if (category) {
      filtered = filtered.filter((p) => p.category.toLowerCase() === category);
    }
    if (brand) {
      filtered = filtered.filter((p) => p.brand.toLowerCase() === brand);
    }
    if (gender) {
      filtered = filtered.filter((p) => p.gender.toLowerCase() === gender);
    }
    if (query) {
      filtered = filtered.filter((p) => fuzzyMatchName(query, p.name));
    }

    const results = filtered.map((p) => {
      const offers = seededOffers.filter((o) => o.productId === p.id);
      return buildSearchResult(p, offers);
    });

    if (minPriceParam != null || maxPriceParam != null) {
      const filteredByPrice = results.filter((r) => {
        if (minPriceParam != null && r.minPrice < minPriceParam) return false;
        if (maxPriceParam != null && r.minPrice > maxPriceParam) return false;
        return true;
      });
      applySort(filteredByPrice, seededProducts, sort);
      return filteredByPrice;
    }

    applySort(results, seededProducts, sort);
    return results;
  },

  async getProductOffers(productId: string): Promise<OfferResult[]> {
    return seededOffers
      .filter((o) => o.productId === productId)
      .sort((a, b) => a.price - b.price)
      .map(mapOffer);
  },

  async getSimilarProducts(slug: string): Promise<SimilarProductResult[]> {
    const product = seededProducts.find((p) => p.slug === slug);
    if (!product) return [];

    const sameCategory = seededProducts.filter(
      (p) =>
        p.category === product.category &&
        p.slug !== slug
    );

    const similar: SimilarProductResult[] = [];
    const seen = new Set<string>();

    for (const p of sameCategory) {
      const sameBrand = p.brand === product.brand;
      const sameColor =
        (p.color ?? "").toLowerCase() === (product.color ?? "").toLowerCase();
      if (sameBrand || sameColor) {
        if (seen.has(p.id)) continue;
        seen.add(p.id);
        const offers = seededOffers.filter((o) => o.productId === p.id);
        const minPrice = offers.length
          ? Math.min(...offers.map((o) => o.price))
          : 0;
        similar.push({
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          category: p.category,
          image: p.image,
          minPrice,
        });
        if (similar.length >= 8) break;
      }
    }

    if (similar.length < 8) {
      for (const p of sameCategory) {
        if (similar.length >= 8) break;
        if (seen.has(p.id)) continue;
        seen.add(p.id);
        const offers = seededOffers.filter((o) => o.productId === p.id);
        const minPrice = offers.length
          ? Math.min(...offers.map((o) => o.price))
          : 0;
        similar.push({
          id: p.id,
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          category: p.category,
          image: p.image,
          minPrice,
        });
      }
    }

    return similar.slice(0, 8);
  },

  async getProductBySlug(slug: string): Promise<ProductDetail | null> {
    const product = seededProducts.find((p) => p.slug === slug);
    if (!product) return null;

    const offers = seededOffers
      .filter((o) => o.productId === product.id)
      .map(mapOffer)
      .sort((a, b) => a.price - b.price);

    const similarProducts = await this.getSimilarProducts(slug);

    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      brand: product.brand,
      gender: product.gender,
      image: product.image,
      color: product.color ?? null,
      material: product.material ?? null,
      style: product.style ?? null,
      offers,
      similarProducts,
    };
  },

  async getProductsBySlugs(slugs: string[]): Promise<ProductSearchResult[]> {
    if (slugs.length === 0) return [];
    const set = new Set(slugs.map((s) => s.trim().toLowerCase()));
    const filtered = seededProducts.filter((p) =>
      set.has(p.slug.toLowerCase())
    );
    return filtered.map((p) => {
      const offers = seededOffers.filter((o) => o.productId === p.id);
      return buildSearchResult(p, offers);
    });
  },
};

export interface DatasetProductForSync {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  gender: string;
  image: string | null;
  color: string | null;
  material: string | null;
  style: string | null;
  createdAt: Date;
}

export interface DatasetOfferForSync {
  id: string;
  productId: string;
  store: string;
  price: number;
  outboundUrl: string;
  discountPercent: number | null;
  deliveryTime: string | null;
}

export function getDatasetForSync(): {
  products: DatasetProductForSync[];
  offers: DatasetOfferForSync[];
} {
  const products: DatasetProductForSync[] = seededProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    brand: p.brand,
    gender: p.gender,
    image: p.image,
    color: p.color ?? null,
    material: p.material ?? null,
    style: p.style ?? null,
    createdAt: new Date(p.createdAt),
  }));
  const offers: DatasetOfferForSync[] = seededOffers.map((o) => ({
    id: o.id,
    productId: o.productId,
    store: o.store,
    price: o.price,
    outboundUrl: o.outboundUrl,
    discountPercent: o.discountPercent ?? null,
    deliveryTime: o.deliveryTime ?? null,
  }));
  return { products, offers };
}
