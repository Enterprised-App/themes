// Product page for the motion themes: options, quantity, add to cart and buy now, delivery check, details, reviews, related.
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { data, Link, useLoaderData, useNavigate, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Quantity, useCart } from "../cart";
import { Accordion, ChoicePicker, OptionPicker, Stars } from "../content";
import { DeliveryCheck } from "../delivery";
import { ProductReviews } from "../reviews";
import { averageRating, buyNowHref, lineId, listed, money, optionsOf, productHref } from "../types";
import { ease, m, Reveal, tap } from "./ui";

export function productLoader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const { store } = context;
	const product = store.products.find((p) => p.id === params.id);
	if (!product) throw data("Not found", { status: 404 });
	const options = optionsOf(store.products, product);
	const base = options[0];
	const related = listed(store.products).filter((p) => p.id !== base.id && p.category === base.category).concat(listed(store.products).filter((p) => p.id !== base.id && p.category !== base.category)).slice(0, 4);
	const help = (store.pages ?? []).filter((p) => ["shipping", "returns", "contact"].includes(p.slug)).map(({ slug, title }) => ({ slug, title }));
	return { product, options, related, help, currency: store.currency, storeName: store.name, hasFaqs: !!store.faqs?.length };
}

export const productMeta: MetaFunction<typeof productLoader> = ({ data }) => data ? [
	{ title: `${data.options[0].name} · ${data.storeName}` },
	{ name: "description", content: data.options[0].description ?? "" },
	...(data.options[0].image ? [{ property: "og:image", content: data.options[0].image }] : []),
	{ "script:ld+json": { "@context": "https://schema.org", "@type": "Product", name: data.options[0].name, description: data.options[0].description, image: data.options[0].image, offers: data.options.map((o) => ({ "@type": "Offer", price: o.price / 100, priceCurrency: data.currency, availability: "https://schema.org/InStock" })), ...(data.options[0].reviews?.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: averageRating(data.options[0].reviews).toFixed(1), reviewCount: data.options[0].reviews.length } } : {}) } },
] : [];

export function MotionProduct() {
	const d = useLoaderData<typeof productLoader>();
	return <ProductView key={d.product.id} {...d} />;
}

function ProductView({ product, options, related, help, currency }: ReturnType<typeof productLoader>) {
	const base = options[0];
	const [id, setId] = useState(product.id);
	const [qty, setQty] = useState(1);
	const cart = useCart();
	const navigate = useNavigate();
	const chosen = options.find((o) => o.id === id) ?? product;
	const rating = averageRating(base.reviews);
	const [choice, setChoice] = useState("");
	const picked = chosen.choices?.values.includes(choice) ? choice : chosen.choices?.values[0];
	const line = picked ? `${chosen.id}::${picked}` : lineId([chosen], chosen.id);
	return (
		<main className="wrap">
			<nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Shop</Link>{base.category && <> / <Link to={`/?category=${encodeURIComponent(base.category)}#shop`}>{base.category}</Link></>} / <span aria-current="page">{base.name}</span></nav>
			<div className="pdp">
				<m.div className="pdp-img" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
					<AnimatePresence mode="wait">{(chosen.image ?? base.image) && <m.img key={chosen.image ?? base.image} src={chosen.image ?? base.image} alt={base.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}</AnimatePresence>
					{base.badge && <span className="badge">{base.badge}</span>}
				</m.div>
				<m.div className="pdp-info" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }}>
					<h1>{base.name}</h1>
					{rating > 0 && <a className="rating" href="#reviews"><Stars rating={rating} size="sm" /> {rating.toFixed(1)} · {base.reviews!.length} review{base.reviews!.length > 1 ? "s" : ""}</a>}
					<AnimatePresence mode="wait"><m.p key={chosen.price} className="price" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>{money(chosen.price * qty, currency)}{qty > 1 && <small> ({qty} × {money(chosen.price, currency)})</small>}</m.p></AnimatePresence>
					{base.description && <p className="desc">{base.description}</p>}
					<OptionPicker options={options} value={chosen.id} onChange={setId} currency={currency} />
					<ChoicePicker product={chosen} value={picked ?? ""} onChange={setChoice} />
					<div className="buy">
						<Quantity value={qty} onChange={setQty} />
						<m.button {...tap} className="btn btn-grow" onClick={() => cart.add(line, qty)}>Add to cart</m.button>
					</div>
					<m.button {...tap} className="btn btn-plain btn-wide" onClick={() => navigate(buyNowHref(line, qty))}>Buy now</m.button>
					<p className="muted small">Pay with UPI, cards or netbanking. Secure checkout.</p>
					<DeliveryCheck className="ship-inline" label="Check delivery to your pincode" />
					{base.details?.length ? <Accordion items={base.details.map((d) => ({ q: d.title, a: d.body }))} /> : null}
					{help.length > 0 && <p className="help-links">{help.map((h, i) => <span key={h.slug}>{i > 0 && " · "}<Link to={`/pages/${h.slug}`}>{h.title}</Link></span>)}</p>}
				</m.div>
			</div>
			<div className="band"><ProductReviews productId={base.id} reviews={base.reviews} /></div>
			{related.length > 0 && (
				<section className="band" aria-labelledby="related-title">
					<div className="band-head"><h2 id="related-title">You may also like</h2><Link className="link-more" to="/">Shop all →</Link></div>
					<ul className="grid grid-4">{related.map((p, i) => (
						<Reveal as="li" key={p.id} delay={i * 0.05} className="card">
							<Link to={productHref(p)} className="card-img">{p.image && <img src={p.image} alt="" loading="lazy" />}</Link>
							<div className="card-body"><h3><Link to={productHref(p)}>{p.name}</Link></h3><p className="price">{money(p.price, currency)}</p></div>
						</Reveal>
					))}</ul>
				</section>
			)}
		</main>
	);
}
