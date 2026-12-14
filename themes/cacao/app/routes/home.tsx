import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { listed, money, previewHead, productHref, storeFromMatches, useCart, useStore, type Product } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Cacao") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

function Card({ product }: { product: Product }) {
	const store = useStore();
	const cart = useCart();
	const options = [product, ...store.products.filter((p) => p.variantOf === product.id)];
	const [picked, setPicked] = useState(product.id);
	const p = options.find((o) => o.id === picked) ?? product;
	return (
		<article className="tile">
			<Link to={productHref(product)} className="tile-media">{product.image ? <img src={product.image} alt="" loading="lazy" /> : <span className="img-ph" />}{product.badge && <em>{product.badge}</em>}</Link>
			<div className="tile-body">
				<h3><Link to={productHref(product)}>{product.name}</Link></h3>
				<Link className="why" to={productHref(product)}>Why this one?</Link>
				{options.length > 1 && <div className="chips">{options.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={o.id === p.id} onClick={() => setPicked(o.id)}>{o.option ?? o.name}</button>)}</div>}
				<div className="tile-foot"><span>{money(p.price, store.currency)}</span><button type="button" className="btn btn-sm" onClick={() => cart.add(p.id)}>Add to cart</button></div>
			</div>
		</article>
	);
}

export default function Home() {
	const store = useStore();
	const [params] = useSearchParams();
	const only = params.get("category");
	const all = listed(store.products);
	const categories = [...new Set(all.map((p) => p.category ?? "Products"))];
	const shown = only ? categories.filter((c) => c === only) : categories;
	const about = store.pages?.find((p) => p.slug === "about");
	return (
		<main id="shop">
			<h1 className="home-title">{store.tagline ?? store.name}</h1>
			<nav className="tabs" aria-label="Categories">
				<Link to="/" preventScrollReset aria-current={only ? undefined : "page"}>All</Link>
				{categories.map((c) => <Link key={c} to={`/?category=${encodeURIComponent(c)}`} preventScrollReset aria-current={only === c ? "page" : undefined}>{c}</Link>)}
			</nav>
			{shown.map((c) => (
				<section key={c} className="shelf">
					<h2>{c}</h2>
					<div className="tiles-grid">{all.filter((p) => (p.category ?? "Products") === c).map((p) => <Card key={p.id} product={p} />)}</div>
				</section>
			))}
			{!!store.highlights?.length && <section className="section"><div className="tiles">{store.highlights.map((h) => <div key={h.title}><h3>{h.title}</h3><p>{h.text}</p></div>)}</div></section>}
			{about && <section className="story"><h2>{about.title}</h2>{about.body.map((t) => <p key={t}>{t}</p>)}</section>}
		</main>
	);
}
