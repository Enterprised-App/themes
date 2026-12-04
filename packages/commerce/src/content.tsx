// Content blocks every theme can use: option picker, accordion, stars and reviews, footer, preview bar.
// Plain markup with stable class names; each theme styles them in its theme.css.
import { useId } from "react";
import { Link } from "react-router";
import { averageRating, listed, money, type Product, type Review, type StoreData } from "./types";

const SITE = "https://enterprised.app";
/** A link to enterprised.app that says which theme and place it came from. */
export const siteHref = (path: string, theme: string, place: string) => `${SITE}${path}?utm_source=theme-${theme}&utm_medium=${place}`;

/** Options of one product (from optionsOf), as chips. Picks a product id. */
export function OptionPicker({ options, value, onChange, currency, label = "Size" }: { options: Product[]; value: string; onChange(id: string): void; currency: string; label?: string }) {
	if (options.length < 2) return null;
	return (
		<fieldset className="options">
			<legend>{label}</legend>
			<div>{options.map((o) => (
				<label key={o.id} className="option">
					<input type="radio" name={`opt-${options[0].id}`} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
					<span>{o.option ?? o.name}<small>{money(o.price, currency)}</small></span>
				</label>
			))}</div>
		</fieldset>
	);
}

/** Questions and answers, or product detail sections. Native <details>, so it works before JavaScript loads. */
export function Accordion({ items, open = 0 }: { items: { q: string; a: string }[]; open?: number }) {
	return <div className="accordion">{items.map((it, i) => <details key={it.q} open={i === open || undefined}><summary>{it.q}</summary><p>{it.a}</p></details>)}</div>;
}

export function Stars({ rating, size }: { rating: number; size?: "sm" }) {
	const r = Math.round(rating * 2) / 2;
	return <span className={`stars${size ? " stars-sm" : ""}`} role="img" aria-label={`${r} out of 5 stars`} style={{ "--rating": r } as React.CSSProperties}>★★★★★</span>;
}

/** Reviews with the average on top. product links each review to its product (for a store-wide section). */
export function Reviews({ reviews, title = "What customers say", limit }: { reviews: (Review & { product?: Product })[]; title?: string; limit?: number }) {
	const id = useId();
	if (!reviews.length) return null;
	const avg = averageRating(reviews);
	return (
		<section className="reviews" aria-labelledby={id}>
			<div className="reviews-head">
				<h2 id={id}>{title}</h2>
				<p><Stars rating={avg} /> <strong>{avg.toFixed(1)}</strong> from {reviews.length} review{reviews.length > 1 ? "s" : ""}</p>
			</div>
			<ul>{reviews.slice(0, limit).map((r, i) => (
				<li key={i} className="review">
					<Stars rating={r.rating} size="sm" />
					<blockquote>{r.text}</blockquote>
					<p className="review-by">{r.name}{r.date && <> · <time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</time></>}{r.product && <> · <Link to={`/products/${encodeURIComponent(r.product.id)}`}>{r.product.name}</Link></>}</p>
				</li>
			))}</ul>
		</section>
	);
}
/** Every product's reviews, newest first, each tagged with its product. */
export const storeReviews = (store: StoreData) => store.products.flatMap((p) => (p.reviews ?? []).map((r) => ({ ...r, product: p }))).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

/** Footer: shop categories, help, company, contact, and a link to Enterprised. */
export function StoreFooter({ store, theme }: { store: StoreData; theme: string }) {
	const cats = [...new Set(listed(store.products).map((p) => p.category).filter(Boolean))] as string[];
	const page = (slug: string) => store.pages?.find((p) => p.slug === slug);
	const pageLink = (slug: string) => page(slug) && <li><Link to={`/pages/${slug}`}>{page(slug)!.title}</Link></li>;
	const c = store.contact ?? {};
	return (
		<footer className="site-foot">
			<div className="foot-cols">
				<div className="foot-brand">
					<Link to="/" className="foot-name">{store.name}</Link>
					{store.tagline && <p>{store.tagline}</p>}
				</div>
				<nav aria-label="Shop"><h2>Shop</h2><ul>
					<li><Link to="/">All products</Link></li>
					{cats.map((cat) => <li key={cat}><Link to={`/?category=${encodeURIComponent(cat)}#shop`}>{cat}</Link></li>)}
				</ul></nav>
				<nav aria-label="Help"><h2>Help</h2><ul>
					<li><Link to="/track">Track your order</Link></li>
					{pageLink("shipping")}{pageLink("returns")}{pageLink("contact")}
				</ul></nav>
				<nav aria-label="Company"><h2>Company</h2><ul>
					{pageLink("about")}
					{store.posts?.length ? <li><Link to="/blog">Blog</Link></li> : null}
					{c.instagram && <li><a href={`https://instagram.com/${c.instagram}`} rel="noreferrer" target="_blank">Instagram</a></li>}
				</ul></nav>
				{(c.email || c.phone || c.address) && (
					<address><h2>Contact</h2>
						{c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
						{c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>}
						{c.whatsapp && <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} rel="noreferrer" target="_blank">WhatsApp us</a>}
						{c.address && <span>{c.address}</span>}
					</address>
				)}
			</div>
			<div className="foot-base">
				<span>© {new Date().getFullYear()} {store.name}. Secure payments with UPI, cards and netbanking.</span>
				<span className="foot-legal">{page("privacy") && <Link to="/pages/privacy">Privacy</Link>}{page("terms") && <Link to="/pages/terms">Terms</Link>}<a href={siteHref("/", theme, "footer")} rel="noreferrer" target="_blank">Online store by Enterprised</a></span>
			</div>
		</footer>
	);
}

/** Only on a theme's preview site: which theme this is, and how to start a store with it. */
export function PreviewBar({ theme, name }: { theme: string; name: string }) {
	return (
		<div className="preview-bar">
			<span>You're previewing <strong>{name}</strong>, a free Enterprised theme.</span>
			<a href={siteHref(`/themes/${theme}`, theme, "preview-bar")}>About this theme</a>
			<a href={siteHref("/themes", theme, "preview-bar")}>All themes</a>
			<a href={siteHref("/pricing", theme, "preview-bar")}>Pricing</a>
			<a className="preview-cta" href={`https://app.enterprised.app/signup?utm_source=theme-${theme}&utm_medium=preview-bar`}>Start free with {name} →</a>
		</div>
	);
}
