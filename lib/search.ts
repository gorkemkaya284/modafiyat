/**
 * Normalize text for search: lowercase, trim, collapse spaces, remove accents.
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Simple fuzzy match: query terms must appear in order in the normalized string.
 */
export function fuzzyMatch(normalizedHaystack: string, normalizedQuery: string): boolean {
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  let lastIndex = -1;
  for (const term of terms) {
    const idx = normalizedHaystack.indexOf(term, lastIndex + 1);
    if (idx === -1) return false;
    lastIndex = idx;
  }
  return true;
}

/**
 * Normalize product name for similarity: lowercase, remove brand, remove gender words.
 */
export function normalizeNameForSimilar(name: string, brand: string): string {
  let t = name.toLowerCase().trim();
  const brandLower = brand.toLowerCase().trim();
  if (t.startsWith(brandLower)) t = t.slice(brandLower.length).trim();
  t = t.replace(/\b(male|female|women|men|unisex|woman|man)\b/gi, "").replace(/\s+/g, " ").trim();
  return t;
}
