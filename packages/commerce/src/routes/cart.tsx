// /cart: the cart as its own page. Every theme has it; stores set to "page" send Add to cart here.
import { useEffect, useState } from "react";
import { Link, type MetaFunction } from "react-router";
import { Quantity, useCart } from "../cart";
import { useStore } from "../document";
import { Savings, type Saving } from "../savings";
import { money, productHref } from "../types";

export const meta: MetaFunction = () => [{ title: "Your cart" }, { name: "robots", content: "noindex" }];

export default function CartPage() {
	const cart = useCart();
	const { currency } = useStore();
	// The server's price for this cart, so automatic discounts show before checkout. Without it, the plain total.
	const [quote, setQuote] = useState<{ subtotal: number; discount: number; discounts?: Saving[] } | null>(null);
	const key = cart.lines.map((l) => `${l.product.id}:${l.qty}`).join(",");
	useEffect(() => {
		setQuote(null);
		if (!cart.lines.length) return;
		let stale = false;
		fetch("/api/cart", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: cart.lines.map((l) => ({ id: l.product.id, qty: l.qty })) }) })
			.then(async (r) => (r.ok ? await r.json() as typeof quote : null))
			.then((q) => { if (!stale) setQuote(q); }, () => {});
		return () => { stale = true; };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [key]);
	return (
		<main className="cart-page">
			<h1>Your cart</h1>
			{!cart.ready ? null : cart.lines.length === 0 ? <p>Your cart is empty. <Link to="/">Browse products</Link></p> : (
				<>
					<ul>{cart.lines.map(({ product: p, qty, amount }) => (
						<li key={p.id}>
							{p.image && <img src={p.image} alt="" />}
							<Link to={productHref(p)}>{p.name}{p.option ? ` (${p.option})` : ""}</Link>
							<Quantity value={qty} onChange={(n) => cart.set(p.id, n)} label={`Quantity of ${p.name}`} />
							<span>{money(amount, currency)}</span>
							<button type="button" aria-label={`Remove ${p.name}`} onClick={() => cart.set(p.id, 0)}>✕</button>
						</li>
					))}</ul>
					<Savings quote={quote} format={(n) => money(n, currency)} />
					<p className="cart-total"><span>Total</span><span>{money(quote ? quote.subtotal - quote.discount : cart.total, currency)}</span></p>
					<p>Shipping and coupon codes are worked out at checkout.</p>
					<Link className="btn cart-checkout" to="/checkout">Checkout</Link>
				</>
			)}
		</main>
	);
}
