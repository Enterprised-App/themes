// /cart: the cart as its own page. Every theme has it; stores set to "page" send Add to cart here.
import { Link, type MetaFunction } from "react-router";
import { Quantity, useCart } from "../cart";
import { useStore } from "../document";
import { money, productHref } from "../types";

export const meta: MetaFunction = () => [{ title: "Your cart" }, { name: "robots", content: "noindex" }];

export default function CartPage() {
	const cart = useCart();
	const { currency } = useStore();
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
					<p className="cart-total"><span>Total</span><span>{money(cart.total, currency)}</span></p>
					<p>Shipping and any discount are worked out at checkout.</p>
					<Link className="btn cart-checkout" to="/checkout">Checkout</Link>
				</>
			)}
		</main>
	);
}
