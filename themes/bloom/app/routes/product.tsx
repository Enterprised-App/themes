import { useState } from "react";
import { data, Link, useNavigate } from "react-router";
import { buyNowHref, DeliveryCheck, money, ProductReviews, ChoicePicker, lineId, Quantity, useCart } from "@enterprised/commerce";
import type { Route } from "./+types/product";

export function loader({ params, context }: Route.LoaderArgs) {
	const product = context.store.products.find((p) => p.id === params.id);
	if (!product) throw data("Not found", { status: 404 });
	return { product, currency: context.store.currency, storeName: context.store.name };
}

export const meta = ({ data }: Route.MetaArgs) => data ? [{ title: `${data.product.name} · ${data.storeName}` }, { name: "description", content: data.product.description ?? "" }] : [];

export default function Product({ loaderData: { product: p, currency } }: Route.ComponentProps) {
	const [qty, setQty] = useState(1);
	const [choice, setChoice] = useState(p.choices?.values[0] ?? "");
	const line = choice && p.choices?.values.includes(choice) ? `${p.id}::${choice}` : lineId([p], p.id);
	const cart = useCart();
	const navigate = useNavigate();
	return (
		<>
			<Link className="back" to="/">← All products</Link>
			<main className="pdp">
				{p.image ? <img src={p.image} alt={p.name} /> : <div />}
				<div>
					<h1>{p.name}</h1>
					<div className="price">{money(p.price, currency)}</div>
					<p>{p.description}</p>
					<ChoicePicker product={p} value={choice} onChange={setChoice} />
					<div className="buy">
						<Quantity value={qty} onChange={setQty} />
						<button className="btn" onClick={() => cart.add(line, qty)}>Add to cart</button>
					</div>
					<button className="btn btn-plain btn-wide" onClick={() => navigate(buyNowHref(line, qty))}>Buy now</button>
					<DeliveryCheck className="ship ship-inline" />
				</div>
			</main>
			<ProductReviews key={p.id} productId={p.id} reviews={p.reviews} />
		</>
	);
}
