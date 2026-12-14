import { useState } from "react";
import { data, Link, useNavigate } from "react-router";
import { Accordion, buyNowHref, ChoicePicker, DeliveryCheck, lineId, money, OptionPicker, ProductReviews, Quantity, useCart, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/product";

export function loader({ params, context }: Route.LoaderArgs) {
	const product = context.store.products.find((p) => p.id === params.id);
	if (!product) throw data("Not found", { status: 404 });
	return { product, storeName: context.store.name };
}

export const meta = ({ data }: Route.MetaArgs) => data ? [
	{ title: `${data.product.name} · ${data.storeName}` },
	{ name: "description", content: data.product.description ?? "" },
] : [];

export default function Product({ loaderData }: Route.ComponentProps) {
	return <View key={loaderData.product.id} id={loaderData.product.id} />;
}

function View({ id }: { id: string }) {
	const store = useStore();
	const first = store.products.find((p) => p.id === id)!;
	const base = store.products.find((p) => p.id === first.variantOf) ?? first;
	const options = [base, ...store.products.filter((p) => p.variantOf === base.id)];
	const [picked, setPicked] = useState(first.id);
	const p = options.find((o) => o.id === picked) ?? first;
	const [qty, setQty] = useState(1);
	const [choice, setChoice] = useState(p.choices?.values[0] ?? "");
	const line = choice && p.choices?.values.includes(choice) ? `${p.id}::${choice}` : lineId([p], p.id);
	const cart = useCart();
	const navigate = useNavigate();
	const details = base.details ?? [];
	return (
		<>
			<Link className="back" to="/">All products</Link>
			<main className="pdp">
				<div className="pdp-media">{p.image || base.image ? <img src={p.image || base.image} alt={base.name} /> : <span className="img-ph" />}</div>
				<div className="pdp-info">
					<h1>{first.name}</h1>
					<p className="pdp-price price">{money(p.price, store.currency)}</p>
					<p className="pdp-desc">{base.description}</p>
					<OptionPicker options={options} value={p.id} onChange={setPicked} currency={store.currency} label="Pack" />
					<ChoicePicker product={p} value={choice} onChange={setChoice} />
					<div className="pdp-buy">
						<Quantity value={qty} onChange={setQty} />
						<button className="btn" onClick={() => cart.add(line, qty)}>Add to cart</button>
					</div>
					<button className="btn btn-ghost pdp-now" onClick={() => navigate(buyNowHref(line, qty))}>Buy now</button>
					<DeliveryCheck className="ship-form" buttonClassName="btn btn-sm" />
					{details.length > 0 && <Accordion items={details.map((d) => ({ q: d.title, a: d.body }))} />}
				</div>
			</main>
			<ProductReviews key={p.id} productId={p.id} reviews={p.reviews} />
		</>
	);
}
