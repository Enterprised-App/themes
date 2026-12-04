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
	const [hero, ...rest] = store.products;
	const price = (n: number) => money(n, store.currency);
	return (
		<>
			{hero && (
				<section className="hero">
					{hero.image ? <img src={hero.image} alt="" /> : <div />}
					<div className="hero-copy">
						<span className="kicker">{store.tagline}</span>
						<h1><Link to={productHref(hero)}>{hero.name}</Link></h1>
						<p>{hero.description}</p>
						<span className="price">{price(hero.price)}</span>
						<div className="actions"><button className="btn" onClick={() => cart.add(hero.id)}>Add to cart</button><button className="btn btn-ghost" onClick={() => navigate(buyNowHref(hero.id))}>Buy now</button></div>
					</div>
				</section>
			)}
			<main className="grid">
				{rest.map((p) => (
					<article key={p.id} className="item">
						<Link to={productHref(p)} className="item-link">{p.image && <img src={p.image} alt="" loading="lazy" />}<h2>{p.name}</h2></Link>
						<span className="price">{price(p.price)}</span>
						<button className="btn btn-ghost" onClick={() => cart.add(p.id)}>Add to cart</button>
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
