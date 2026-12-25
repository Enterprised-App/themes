// What a product's type adds to its page (the app's product types): a button to another site, a group of products,
// a lead time, or a box for text the buyer wants on the order. Every theme's product page already renders
// ChoicePicker just above its buy buttons, and that renders this, so each theme gets it without a change.
// All text is the owner's, shown as text; a link is used only when it is a plain https address.
import { useEffect, useId, useState } from "react";
import { Link, useRouteLoaderData } from "react-router";
import { useCart } from "./cart";
import { lineId, money, productHref, safeHref, type Product, type StoreData } from "./types";

const KEY = "personalisation"; // { <product id>: text }, kept until the order is placed
const read = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
export const personalisation = {
	get: (id: string) => read()[id.split("::")[0]] ?? "",
	set(id: string, text: string) { localStorage.setItem(KEY, JSON.stringify({ ...read(), [id.split("::")[0]]: text.slice(0, 500) })); },
	clear: () => localStorage.removeItem(KEY),
};
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

/** A box for text the buyer wants on a personalised product. */
export function PersonalisationBox({ product, onChange }: { product: Product; onChange?: (text: string) => void }) {
	const id = useId();
	const [text, setText] = useState("");
	useEffect(() => setText(personalisation.get(product.id)), [product.id]); // after mount, so the server and browser render the same
	return (
		<div className="pk-text">
			<label htmlFor={id}>{product.promptLabel || "Your text"}</label>
			<textarea id={id} rows={2} maxLength={500} required value={text} onChange={(e) => { setText(e.target.value); personalisation.set(product.id, e.target.value); onChange?.(e.target.value); }} />
		</div>
	);
}

export function ProductKind({ product }: { product: Product }) {
	const store = (useRouteLoaderData("root") as { store: StoreData }).store; // not document.tsx: that imports this file's parent
	const cart = useCart();
	const [qty, setQty] = useState<Record<string, number>>({});
	if (product.type === "external") {
		const href = safeHref(product.externalUrl);
		return href ? <p className="pk pk-external">This product is sold on {host(href)}. <a className="btn" href={href} target="_blank" rel="noopener sponsored">{product.buttonText || "Buy now"}</a></p> : null;
	}
	if (product.type === "madeToOrder" && product.leadDays) return <p className="pk pk-lead">Made to order for you. It is ready in about {product.leadDays} {product.leadDays === 1 ? "day" : "days"}.</p>;
	if (product.type === "personalised") return <div className="pk"><PersonalisationBox product={product} /></div>;
	if (product.type === "grouped") {
		const kids = (product.children ?? []).flatMap((id) => store.products.find((p) => p.id === id) ?? []);
		if (!kids.length) return null;
		const picked = kids.filter((k) => (qty[k.id] ?? 0) > 0);
		return (
			<section className="pk pk-group" id="product-group" aria-label="Products in this group">
				<h2>Choose what you want</h2>
				<ul>{kids.map((k) => (
					<li key={k.id}>
						<Link to={productHref(k)}>{k.name}</Link> <span>{money(k.price, store.currency)}</span>
						<input type="number" min={0} max={99} inputMode="numeric" aria-label={`Quantity of ${k.name}`} value={qty[k.id] ?? 0} onChange={(e) => setQty({ ...qty, [k.id]: Math.max(0, Math.min(99, Math.floor(Number(e.target.value)) || 0)) })} />
					</li>
				))}</ul>
				<button type="button" className="btn" disabled={!picked.length} onClick={() => { picked.forEach((k, i) => cart.add(lineId(store.products, k.id), qty[k.id], i < picked.length - 1)); setQty({}); }}>Add to cart</button>
			</section>
		);
	}
	return null;
}
