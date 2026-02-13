export type SortOption = "cheapest" | "best_rating";

export interface ProductWithCheapestOffer {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  cheapestOffer: {
    id: string;
    store: string;
    price: number;
    rating: number | null;
    shippingText: string | null;
    outboundUrl: string;
  };
  allOffers: Array<{
    id: string;
    store: string;
    price: number;
    rating: number | null;
    shippingText: string | null;
    outboundUrl: string;
  }>;
  minPrice: number;
  maxRating: number | null;
}
