// Content blocks every theme can use: option picker, accordion, stars and reviews, footer, preview bar.
// Plain markup with stable class names; each theme styles them in its theme.css.
import { useId } from "react";
import { collectionLinks } from "./collections";
import { Link } from "react-router";
import { ProductKind } from "./product-kind";
import { averageRating, listed, money, type Product, type Review, type StoreData } from "./types";

const SITE = "https://enterprised.app";
/** A link to enterprised.app that says which theme and place it came from. */
export const siteHref = (path: string, theme: string, place: string) => `${SITE}${path}?utm_source=theme-${theme}&utm_medium=${place}`;

/** Options of one product (from optionsOf), as chips. Picks a product id. */
export function OptionPicker({ options, value, onChange, currency, label = "Size" }: { options: Product[]; value: string; onChange(id: string): void; currency: string; label?: string }) {
	if (options.length < 2) return null;
	const samePrice = options.every((o) => o.price === options[0].price);
	return (
		<fieldset className="options">
			<legend>{label}</legend>
			<div>{options.map((o) => (
				<label key={o.id} className="option">
					<input type="radio" name={`opt-${options[0].id}`} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
					<span>{o.option ?? o.name}{!samePrice && <small>{money(o.price, currency)}</small>}</span>
				</label>
			))}</div>
		</fieldset>
	);
}

/** A product's choice that doesn't change the price, e.g. grind size. Renders nothing for products without one. */
export function ChoicePicker({ product, value, onChange }: { product: Product; value: string; onChange(choice: string): void }) {
	// ProductKind: the extras of a product's type (see product-kind.tsx), so every theme shows them.
	if (!product.choices?.values.length) return <ProductKind product={product} />;
	return (
		<>
		<ProductKind product={product} />
		<fieldset className="choices">
			<legend>{product.choices.label}</legend>
			<div>{product.choices.values.map((v) => (
				<label key={v}><input type="radio" name={`choice-${product.id}`} value={v} checked={value === v} onChange={() => onChange(v)} /> <span>{v}</span></label>
			))}</div>
		</fieldset>
		</>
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

/** "Built with Enterprised": a light badge for the footer. A plain link with no rel="nofollow", so it passes link credit to enterprised.app.
 *  Stores that show it (store.badge) get ₹50 off their monthly plan. Styles are inline so it looks the same in every theme. */
export function BuiltWithBadge() {
	return (
		<a href={SITE} target="_blank" rel="noopener" title="Built with Enterprised" className="built-with"
			style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 14px 0 8px", border: "1px solid #e5e7eb", borderRadius: 999, background: "#fff", color: "#6b7280", font: "500 13px/1 system-ui, sans-serif", textDecoration: "none", boxShadow: "0 1px 2px rgb(0 0 0 / 0.04)", whiteSpace: "nowrap" }}>
			<svg width="22" height="20" viewBox="0 0 800 741" fill="none" aria-hidden="true"><path d="M779.447 239.412L410.28 440.592V713.469L779.447 512.286V239.412Z" fill="#AD54FF" /><path d="M793.833 212.734L400.003 0L400.016 23.3199L768.332 222.152L400.003 422.877L31.6715 222.152L400.016 23.3199L400.003 0L6.1699 212.734C2.53884 214.32 0 217.938 0 222.152V518.342H0.0355987C0.0388352 521.97 1.97249 525.476 5.38026 527.331L394.324 739.292L394.403 739.342L394.406 739.347L394.477 739.392L394.555 739.441L394.634 739.489L394.709 739.536L394.791 739.583L394.95 739.675L395.028 739.719L395.036 739.724L395.11 739.764L395.189 739.808L395.272 739.85L395.285 739.856L395.354 739.892L395.439 739.934L395.516 739.974L395.604 740.013L395.686 740.054L395.707 740.063L395.832 740.12L395.853 740.13L395.939 740.167L396.023 740.202L396.108 740.238L396.371 740.34L396.456 740.372L396.536 740.401L396.544 740.405L396.631 740.435L396.706 740.461L396.718 740.466L396.809 740.494L396.945 740.539L396.987 740.552L397.074 740.578L397.165 740.603L397.186 740.61L397.256 740.629L397.348 740.654L397.359 740.658L397.484 740.691L397.638 740.726L397.72 740.746L397.895 740.785L397.932 740.793L397.99 740.804L398.176 740.838L398.18 740.84L398.362 740.87L398.437 740.882L398.458 740.885L398.686 740.917L398.697 740.919L398.934 740.945L398.951 740.948L399.029 740.954L399.212 740.971L399.22 740.972L399.469 740.987H399.473L399.515 740.988L399.709 740.996H399.738L399.759 740.998L400.003 741.001L400.248 740.998L400.269 740.996H400.298L400.492 740.988L400.529 740.987H400.532L400.782 740.972L400.795 740.971L400.973 740.954L401.05 740.948L401.068 740.945L401.304 740.919L401.316 740.917L401.544 740.885L401.565 740.882L401.639 740.87L401.822 740.84L401.825 740.838L402.011 740.804L402.074 740.793L402.107 740.785L402.369 740.726L402.518 740.691L402.641 740.658L402.659 740.654L402.744 740.629L402.816 740.61L402.837 740.603L402.927 740.578L403.047 740.54L403.055 740.539L403.105 740.523L403.197 740.494L403.283 740.466L403.296 740.461L403.371 740.435L403.458 740.405L403.466 740.401L403.549 740.372L403.636 740.34L403.723 740.306L403.806 740.272L403.893 740.238L403.979 740.202L404.063 740.167L404.149 740.13L404.17 740.12L404.295 740.063L404.319 740.054L404.401 740.013L404.485 739.974L404.568 739.934L404.651 739.892L404.722 739.856L404.73 739.85L404.812 739.808L404.895 739.764L404.966 739.724L404.974 739.719L405.052 739.675H405.057L405.214 739.583L405.372 739.489L405.45 739.441L405.524 739.392L405.595 739.347L405.604 739.342L405.678 739.292L794.625 527.331C798.029 525.476 799.963 521.97 799.968 518.342H800V222.152C800 217.938 797.466 214.32 793.833 212.734ZM20.5566 239.412L389.722 440.592V713.469L20.5566 512.286V239.412ZM410.28 440.592L779.447 239.412V512.286L410.28 713.469V440.592Z" fill="#EBEBEB" /><path d="M389.722 440.592L20.5566 239.412V512.286L389.722 713.469V440.592Z" fill="#3A292B" /><path d="M400.016 23.3199L31.6715 222.152L400.003 422.877L768.332 222.152L400.016 23.3199Z" fill="#FF4F01" /></svg>
			<span>Built with <strong style={{ color: "#111827", fontWeight: 600 }}>Enterprised</strong></span>
		</a>
	);
}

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
					{collectionLinks(store).map((c) => <li key={c.id}><Link to={`/c/${c.id}`}>{c.name}</Link></li>)}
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
			{store.badge && <p className="built-with-row" style={{ display: "flex", justifyContent: "center", margin: 0, padding: "0 16px 24px" }}><BuiltWithBadge /></p>}
		</footer>
	);
}

/** Links to the store's pages (about, refunds, privacy, terms…) for a theme's own footer. */
export function PageLinks({ store }: { store: StoreData }) {
	return <nav className="page-links" aria-label="Store pages">{(store.pages ?? []).map((p) => <Link key={p.slug} to={`/pages/${p.slug}`}>{p.title}</Link>)}</nav>;
}

/** Only on a theme's preview site: which theme this is, and how to start a store with it. */
export function PreviewBar({ theme, name }: { theme: string; name: string }) {
	return (
		<div className="preview-bar">
			<span>You're previewing <strong>{name}</strong>, a free Enterprised theme.</span>
			<a href={siteHref(`/templates/${theme}`, theme, "preview-bar")}>About this theme</a>
			<a href={siteHref("/templates", theme, "preview-bar")}>All themes</a>
			<a href={siteHref("/pricing", theme, "preview-bar")}>Pricing</a>
			<a className="preview-cta" href={`https://app.enterprised.app/signup?utm_source=theme-${theme}&utm_medium=preview-bar`}>Start free with {name}</a>
		</div>
	);
}
