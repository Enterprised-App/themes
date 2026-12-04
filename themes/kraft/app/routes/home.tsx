import { Link, useNavigate } from "react-router";
import { buyNowHref, DeliveryCheck, money, productHref, storeFromMatches, TrackOrder, useCart, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

export default function Home() {
	const store = useStore();
	const cart = useCart();
	const navigate = useNavigate();
	return (
		<>
			<section className="intro"><h1>{store.tagline || store.name}</h1></section>
			<main>
				{store.products.map((p) => (
					<article key={p.id} className="row">
						<Link to={productHref(p)} tabIndex={-1} aria-hidden="true">{p.image ? <img src={p.image} alt="" loading="lazy" /> : <div />}</Link>
						<div>
							<h2><Link to={productHref(p)}>{p.name}</Link></h2>
							<p>{p.description}</p>
							<div className="price">{money(p.price, store.currency)}</div>
							<div className="buy">
								<button className="btn" onClick={() => cart.add(p.id)}>Add to cart</button>
								<button className="btn btn-plain" onClick={() => navigate(buyNowHref(p.id))}>Buy now</button>
							</div>
						</div>
					</article>
				))}
			</main>
			<section className="ship" aria-label="Delivery">
				<DeliveryCheck />
				<TrackOrder />
			</section>
		</>
	);
}
