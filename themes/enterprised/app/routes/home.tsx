import { Link } from "react-router";
import { money, productHref, previewHead, storeFromMatches, useCart, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Enterprised") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

export default function Home() {
	const store = useStore();
	const cart = useCart();
	return (
		<>
			<section className="hero"><h1>{store.name}</h1>{store.tagline && <p>{store.tagline}</p>}</section>
			<main className="grid">
				{store.products.map((p) => (
					<article key={p.id} className="card">
						<Link to={productHref(p)} className="card-link">
							{p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="img-ph" />}
							<span className="card-body"><h2>{p.name}</h2><span className="muted">{p.description}</span></span>
						</Link>
						<div className="card-foot"><span className="price">{money(p.price, store.currency)}</span><button className="btn btn-sm" onClick={() => cart.add(p.id)}>Add to cart</button></div>
					</article>
				))}
			</main>
		</>
	);
}
