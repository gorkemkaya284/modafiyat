export interface OfferResult {
  id: string;
  store: string;
  price: number;
  outboundUrl: string;
  discountPercent?: number | null;
  deliveryTime?: string | null;
}

export interface ProductSearchResult {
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
  minPrice: number;
  cheapestOffer: OfferResult | null;
  allOffers: OfferResult[];
}

export interface SimilarProductResult {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  image: string | null;
  minPrice: number;
}

export interface ProductDetail {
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
  offers: OfferResult[];
  similarProducts: SimilarProductResult[];
}

export type SortOption = "cheapest" | "expensive" | "newest";

export interface SearchParams {
  query?: string;
  category?: string;
  brand?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
}

export interface ProductProvider {
  searchProducts(params: SearchParams): Promise<ProductSearchResult[]>;
  getProductOffers(productId: string): Promise<OfferResult[]>;
  getProductBySlug(slug: string): Promise<ProductDetail | null>;
  getProductsBySlugs(slugs: string[]): Promise<ProductSearchResult[]>;
  getSimilarProducts(slug: string): Promise<SimilarProductResult[]>;
}
