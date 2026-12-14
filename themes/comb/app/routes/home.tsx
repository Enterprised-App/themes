import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { buyNowHref, listed, money, previewHead, productHref, storeFromMatches, useCart, useStore, type Product } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Comb") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

const ACCENTS = ["lime", "sky", "mint", "lilac"];

function Card({ product, accent }: { product: Product; accent: string }) {
	const store = useStore();
	const cart = useCart();
	const navigate = useNavigate();
	const options = [product, ...store.products.filter((p) => p.variantOf === product.id)];
	const [picked, setPicked] = useState(product.id);
	const p = options.find((o) => o.id === picked) ?? product;
	return (
		<article className={`jar ${accent}`}>
			<Link to={productHref(product)} className="jar-media">{product.image ? <img src={product.image} alt="" loading="lazy" /> : <span className="img-ph" />}</Link>
			<div className="jar-body">
				{product.category && <p className="jar-origin">{product.category}</p>}
				<h3><Link to={productHref(product)}>{product.name}</Link></h3>
				{product.badge && <p className="jar-meta">{product.badge}</p>}
				<p className="jar-price">{money(p.price, store.currency)}</p>
				{options.length > 1 && (
					<label className="jar-size">Jar size
						<select value={p.id} onChange={(e) => setPicked(e.target.value)}>{options.map((o) => <option key={o.id} value={o.id}>{o.option ?? o.name}</option>)}</select>
					</label>
				)}
				<button type="button" className="btn btn-block" onClick={() => navigate(buyNowHref(p.id))}>Buy now · {money(p.price, store.currency)}</button>
				<button type="button" className="btn btn-ghost btn-block" onClick={() => cart.add(p.id)}>Add to cart</button>
			</div>
		</article>
	);
}

export default function Home() {
	const store = useStore();
	const [params] = useSearchParams();
	const only = params.get("category");
	const all = listed(store.products);
	const origins = [...new Set(all.map((p) => p.category).filter(Boolean))] as string[];
	const accent = (category?: string) => ACCENTS[Math.max(0, origins.indexOf(category ?? "")) % ACCENTS.length];
	const email = store.contact?.email;
	return (
		<main>
			<section className="guide">
				<h1>{store.tagline ?? store.name}</h1>
				{store.intro && <p>{store.intro}{email && <> Questions? Email <a href={`mailto:${email}`}>{email}</a>.</>}</p>}
			</section>
			<section className="section ruled" id="shop">
				<h2>{only ? `Honey from ${only}` : "Shop the catalogue"}</h2>
				<div className="jars">{all.filter((p) => !only || p.category === only).map((p) => <Card key={p.id} product={p} accent={accent(p.category)} />)}</div>
				{only && <p><Link to="/#shop">See every origin</Link></p>}
			</section>
			{origins.length > 0 && (
				<section className="section ruled" id="origins">
					<h2>Where it comes from</h2>
					<div className="origins">
						{origins.map((o) => (
							<Link key={o} className={`origin ${accent(o)}`} to={`/?category=${encodeURIComponent(o)}#shop`}>
								<h3>{o}</h3>
								<p>{store.highlights?.find((h) => h.title === o)?.text}</p>
							</Link>
						))}
					</div>
				</section>
			)}
		</main>
	);
}
