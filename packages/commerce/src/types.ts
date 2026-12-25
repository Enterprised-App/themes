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
	/** Product type (the app's product-types-pure.ts); a simple product has none. external: a button to another site, never in a cart. grouped: a page of other products. madeToOrder: ready in leadDays. personalised: the buyer types text (promptLabel) that goes on the order. */
	type?: "grouped" | "external" | "madeToOrder" | "personalised"; externalUrl?: string; buttonText?: string; leadDays?: number; depositPct?: number; children?: string[]; promptLabel?: string;
	/** A pick that doesn't change the price, e.g. grind size. The first value is the default. */ choices?: { label: string; values: string[] };
};
/** html: set for pages written in the admin's editor; shown instead of body. */
export type Page = { slug: string; title: string; body: string[]; html?: string; /** From the admin's editor. The Manual theme uses the first tag as the sidebar group. */ tags?: string[]; description?: string };
export type Post = { slug: string; title: string; excerpt: string; date: string; image?: string; body: string[]; /** Product ids to link at the end. */ products?: string[]; /** Topic labels; themes may show the first, e.g. "Design". */ tags?: string[] };
export type CartStyle = "drawer" | "page";
/** A service a leads website sells, with its own page at /<slug> and one per city at /<slug>/<city>. */
export type LeadService = { slug: string; name: string; text?: string };
/** A place a leads website serves, with its own page at /<slug>. */
export type LeadCity = { slug: string; name: string; text?: string };
/** Leads websites: forms and pages for services and cities instead of products and checkout. */
/** A priced engagement on a services website's pricing page (the Keyforce template). */
export type LeadPlan = { name: string; kind: string; price: string; unit: string; from?: boolean; popular?: boolean; cta: string; intro: string; groups: { title: string; items: string[]; excluded?: boolean }[] };
export type LeadsConfig = { /** Button text. */ cta?: string; /** Priced engagements, for templates with a pricing page. */ plans?: LeadPlan[]; /** Shown after the form is sent. */ thanks?: string; /** Ask for the company name (B2B). */ askCompany?: boolean; services: LeadService[]; cities: LeadCity[] };

/** A portfolio website's project: a page at /work/<slug> with a short case study. Images are paths or URLs. */
export type PortfolioProject = { slug: string; title: string; category?: string; year?: string; client?: string; role?: string; summary?: string; cover: string; challenge?: string; approach?: string; approachImage?: string; outcome?: string; outcomeImage?: string };
/** Portfolio websites (the Tanya template): projects, an about page and a contact form instead of products and checkout. */
export type PortfolioConfig = {
	/** Short line next to the name in the navbar, e.g. "Independent designer". */ role?: string;
	/** Small line above the name on the home page, e.g. "Portfolio, 2019 / 2026". */ label?: string;
	/** A sentence under "Selected work" on the work page. */ workIntro?: string;
	/** Hairlined facts under the hero's About section, e.g. { label: "Based in", value: "Lisbon" }. */ facts?: { label: string; value: string }[];
	projects: PortfolioProject[];
	/** The About section on the home page. */ aboutHeading?: string; aboutText?: string;
	about?: { lead?: string; image?: string; imageAlt?: string; paragraphs?: string[]; experience?: { period: string; title: string; place?: string }[]; tools?: { name: string; tools: string; note?: string }[]; steps?: { title: string; text: string }[] };
	contact?: { heading?: string; replyTime?: string; services?: string[]; budgets?: string[]; cta?: string; thanks?: string };
	/** Social links in the footer. */ links?: { label: string; href: string }[];
	/** Short lines under the hero, e.g. "Designed to endure.". */ heroLines?: string[];
	/** What the studio offers. price is a starting price in minor units (paise, cents), shown with money(). */ services?: { title: string; text: string; price?: number; image?: string }[];
	/** How a project runs, step by step. */ process?: { title: string; duration?: string; text: string }[];
	/** Kind words from clients. */ testimonials?: { quote: string; name: string; role?: string; image?: string }[];
	/** Big numbers, e.g. { value: "24", label: "Brands built" }. */ stats?: { value: string; label: string }[];
};

export type StoreData = {
	name: string; tagline?: string; currency: string; /** Extra currencies shoppers can pay in (USD, EUR, GBP): shoppers in those countries see converted prices. */ currencies?: string[]; /** Set when the store is shown in a shopper's currency: the store's own. */ baseCurrency?: string; products: Product[];
	/** A sentence or two under the tagline on the home page. */ intro?: string;
	heroImage?: string;
	/** Three or four short promises (free shipping, COD, returns…) shown under the hero. */ highlights?: { title: string; text: string }[];
	/** About, shipping, returns, privacy, terms…, at /pages/<slug> and in the footer. */ pages?: Page[];
	/** Blog posts at /blog. */ posts?: Post[];
	faqs?: { q: string; a: string }[];
	/** What Add to cart does: open the sidebar, or go to the /cart page. Unset: the theme's default. */ cart?: CartStyle;
	/** "leads": a website that collects enquiries (see `leads`). Unset: an online store. */ kind?: "shop" | "leads" | "portfolio" | "docs";
	/** Only for kind "portfolio". */ portfolio?: PortfolioConfig;
	/** Only for kind "leads". */ leads?: LeadsConfig;
	/** The store's own kinds of content, declared by the owner (each gets a dashboard page). Field types: text, longtext, number, boolean, select, url, image. */
	collections?: { id: string; name: string; titleField: string; page: boolean; home: boolean; form: boolean; api: boolean; fields: { key: string; label: string; type: "text" | "longtext" | "number" | "boolean" | "select" | "url" | "image"; options?: string[]; required?: boolean }[] }[];
	/** The entries of those collections, added by the platform when the store deploys: entries[collection id] is a list of { id, title, ...field values }. */
	entries?: Record<string, Record<string, string | number | boolean>[]>;
	/** Sign in and a newsletter box on the website. The platform keeps the people (workers/lib/members.ts); show the forms only when these are true. */
	members?: { accounts?: boolean; newsletter?: boolean };
	/** Show the "Built with Enterprised" badge in the footer (₹50 off the monthly plan). */ badge?: boolean;
	contact?: { email?: string; phone?: string; whatsapp?: string; address?: string; instagram?: string };
};

export const money = (minor: number, currency: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(minor / 100);
/** A cart line's key: the product id, plus "::<choice>" for products with choices (the first one if none is picked). */
export const lineId = (products: Product[], key: string) => {
	const choice = !key.includes("::") && products.find((p) => p.id === key)?.choices?.values[0];
	return choice ? `${key}::${choice}` : key;
};
/** The product behind a cart line key, named with its choice. Undefined if either no longer exists. */
export const lineProduct = (products: Product[], key: string): Product | undefined => {
	const [id, choice] = key.split("::");
	const p = products.find((x) => x.id === id);
	if (!p || choice === undefined) return p;
	return p.choices?.values.includes(choice) ? { ...p, id: key, name: `${p.name} (${choice})` } : undefined;
};
export const productHref = (p: Pick<Product, "id">) => `/products/${encodeURIComponent(p.id.split("::")[0])}`;
export const buyNowHref = (id: string, qty = 1) => `/checkout?buy=${encodeURIComponent(id)}&qty=${qty}`;
/** Products to list: options (variantOf) are reached from their parent. */
export const listed = (products: Product[]) => products.filter((p) => !p.variantOf);
/** A product and its options, parent first. */
export const optionsOf = (products: Product[], p: Product) => {
	const base = (p.variantOf && products.find((x) => x.id === p.variantOf)) || p;
	return [base, ...products.filter((x) => x.variantOf === base.id)];
};
export const averageRating = (reviews: Review[] = []) => reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

/** A link from the owner that is safe to put in an href: a plain https address, or nothing. */
export const safeHref = (url?: string) => (url && /^https:\/\/[^\s]+$/.test(url) ? url : undefined);
