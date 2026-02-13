export const CATEGORIES = [
  "dresses",
  "shoes",
  "bags",
  "jackets",
  "tshirts",
  "jeans",
] as const;

export const BRANDS = [
  "Zara",
  "H&M",
  "Nike",
  "Adidas",
  "Mango",
  "Pull&Bear",
  "Stradivarius",
  "LC Waikiki",
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  dresses: "Dresses",
  shoes: "Shoes",
  bags: "Bags",
  jackets: "Jackets",
  tshirts: "T-Shirts",
  jeans: "Jeans",
};

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "https://pricepilot.example.com";
}
