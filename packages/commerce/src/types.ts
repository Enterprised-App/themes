// A store's data: its store.json, which the owner edits in the Enterprised admin. Prices are in paise (₹499 is 49900).
// category groups products into filter pills; badge is a short label on the card (e.g. "Single origin"). Both optional.
export type Product = { id: string; name: string; description?: string; price: number; image?: string; category?: string; badge?: string };
export type StoreData = { name: string; tagline?: string; currency: string; products: Product[] };

export const money = (minor: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(minor / 100);
export const productHref = (p: Pick<Product, "id">) => `/products/${encodeURIComponent(p.id)}`;
export const buyNowHref = (id: string, qty = 1) => `/checkout?buy=${encodeURIComponent(id)}&qty=${qty}`;
