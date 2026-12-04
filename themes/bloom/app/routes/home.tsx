import { useState } from "react";
import { Link } from "react-router";
import { DeliveryCheck, money, productHref, storeFromMatches, TrackOrder, useCart, useStore, type Product } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

export default function Home() {
	const store = useStore();
	const [pick, setPick] = useState("All");
	const groups = [...new Set(store.products.map((p) => p.category ?? "Products"))];
	const shown = pick === "All" ? groups : [pick];
	return (
		<>
			<section className="hero">
				<h1>{store.tagline || store.name}</h1>
				<a className="btn" href="#shop">Shop now</a>
			</section>
			{groups.length > 1 && (
				<nav id="shop" className="pills" aria-label="Categories">
					{["All", ...groups].map((g) => <button key={g} aria-pressed={pick === g} onClick={() => setPick(g)}>{g}</button>)}
				</nav>
			)}
			<main>
				{shown.map((g) => (
					<section key={g} className="group">
						<h2>{g}</h2>
						<div className="grid">{store.products.filter((p) => (p.category ?? "Products") === g).map((p) => <Card key={p.id} p={p} currency={store.currency} />)}</div>
					</section>
				))}
			</main>
			<section className="ship" aria-label="Delivery">
				<DeliveryCheck />
				<TrackOrder />
			</section>
		</>
	);
}

function Card({ p, currency }: { p: Product; currency: string }) {
	const cart = useCart();
	return (
		<article className="card">
			<Link to={productHref(p)} className="card-img" tabIndex={-1} aria-hidden="true">
				{p.image ? <img src={p.image} alt="" loading="lazy" /> : <div />}
				{p.badge && <span className="badge">{p.badge}</span>}
			</Link>
			<div className="card-body">
				<h3><Link to={productHref(p)}>{p.name}</Link></h3>
				{p.description && <p>{p.description}</p>}
				<span className="price">{money(p.price, currency)}</span>
				<button className="btn btn-wide" onClick={() => cart.add(p.id)}>Add to cart</button>
			</div>
		</article>
	);
}
