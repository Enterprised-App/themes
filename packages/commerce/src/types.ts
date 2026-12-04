// A store's data: its store.json, which the owner edits in the Enterprised admin. Prices are in paise (₹499 is 49900).
// Everything past id, name and price is optional, and themes show only what is there.
export type Review = { name: string; rating: number; text: string; date?: string };
export type Product = {
	id: string; name: string; description?: string; price: number; image?: string;
	/** Groups products into filter pills and footer links. */ category?: string;
	/** Short label on the card, e.g. "Single origin". */ badge?: string;
	/** Makes this product an option of another (e.g. the 500g bag of a 250g coffee). It is a real product with its own price,
	 *  so the cart and the server's pricing need nothing new; lists show only the parent. */ variantOf?: string;
	/** The option's label in the picker, e.g. "500g". */ option?: string;
	/** Accordion sections on the product page, e.g. Tasting notes, Shipping and returns. */ details?: { title: string; body: string }[];
	reviews?: Review[];
};
export type Page = { slug: string; title: string; body: string[] };
export type Post = { slug: string; title: string; excerpt: string; date: string; image?: string; body: string[]; /** Product ids to link at the end. */ products?: string[] };
export type StoreData = {
	name: string; tagline?: string; currency: string; products: Product[];
	/** A sentence or two under the tagline on the home page. */ intro?: string;
	heroImage?: string;
	/** Three or four short promises (free shipping, COD, returns…) shown under the hero. */ highlights?: { title: string; text: string }[];
	/** About, shipping, returns, privacy, terms…, at /pages/<slug> and in the footer. */ pages?: Page[];
	/** Blog posts at /blog. */ posts?: Post[];
	faqs?: { q: string; a: string }[];
	contact?: { email?: string; phone?: string; whatsapp?: string; address?: string; instagram?: string };
};

export const money = (minor: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(minor / 100);
export const productHref = (p: Pick<Product, "id">) => `/products/${encodeURIComponent(p.id)}`;
export const buyNowHref = (id: string, qty = 1) => `/checkout?buy=${encodeURIComponent(id)}&qty=${qty}`;
/** Products to list: options (variantOf) are reached from their parent. */
export const listed = (products: Product[]) => products.filter((p) => !p.variantOf);
/** A product and its options, parent first. */
export const optionsOf = (products: Product[], p: Product) => {
	const base = (p.variantOf && products.find((x) => x.id === p.variantOf)) || p;
	return [base, ...products.filter((x) => x.variantOf === base.id)];
};
export const averageRating = (reviews: Review[] = []) => reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
