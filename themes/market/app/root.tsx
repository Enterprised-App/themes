// Market theme: clean white catalogue, announcement bar, category pills and a product grid. Layout: bar, sticky header, footer, cart drawer.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { money, BuiltWithBadge, productHref, PageLinks, rootLoader, StoreDocument, useCart, useCartDrawer, type StoreData } from "@enterprised/commerce";
import type { Route } from "./+types/root";
import css from "./theme.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={{ id: "market", name: "Market" }} shell={Shell}>{children}</StoreDocument>;
}

function Shell({ store, children }: { store: StoreData; children: React.ReactNode }) {
	const cart = useCart();
	return (
		<>
			{store.tagline && <p className="bar">{store.tagline}</p>}
			<header className="top">
				<div className="wrap top-in">
					<Link className="logo" to="/"><span className="chip" aria-hidden="true">{store.name.split(/\s+/)[0]}</span>{store.name}</Link>
					<button className="cart-btn" id="open-cart" aria-controls="cart" aria-expanded={cart.open} onClick={() => cart.setOpen(true)}>Cart <span className="count">{cart.count}</span></button>
				</div>
			</header>
			<div className="wrap">
				{children}
				<footer className="foot"><span>© {new Date().getFullYear()} {store.name}. Secure checkout with UPI, cards and netbanking.</span> <Link to="/track">Track your order</Link> <PageLinks store={store} /></footer>
				{store.badge && <p style={{ display: "flex", justifyContent: "center", margin: 0, padding: "0 16px 24px" }}><BuiltWithBadge /></p>}
			</div>
			<Drawer currency={store.currency} />
		</>
	);
}

function Drawer({ currency }: { currency: string }) {
	const { cart, closeRef, drawerProps } = useCartDrawer();
	return (
		<>
			<div className="scrim" hidden={!cart.open} onClick={() => cart.setOpen(false)} />
			<aside className={`drawer${cart.open ? " open" : ""}`} {...drawerProps}>
				<div className="drawer-head"><h2>Your cart</h2><button ref={closeRef} className="btn btn-plain" onClick={() => cart.setOpen(false)}>Close</button></div>
				<ul className="lines">
					{cart.lines.map(({ product: p, qty, amount }) => (
						<li key={p.id}>
							<span><Link to={productHref(p)} onClick={() => cart.setOpen(false)}>{p.name}</Link><small>{money(amount, currency)}</small></span>
							<span className="qty"><button aria-label="Fewer" onClick={() => cart.set(p.id, qty - 1)}>−</button><output>{qty}</output><button aria-label="More" onClick={() => cart.set(p.id, qty + 1)}>+</button></span>
						</li>
					))}
				</ul>
				{cart.lines.length === 0 ? <p className="muted">Your cart is empty.</p> : (
					<div><p className="total"><span>Total</span><span>{money(cart.total, currency)}</span></p><Link className="btn btn-wide" to="/checkout" onClick={() => cart.setOpen(false)}>Checkout</Link></div>
				)}
			</aside>
		</>
	);
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return <section className="intro"><h1>{notFound ? "Page not found" : "Something went wrong"}</h1><p>{notFound ? "That page doesn't exist." : "Please try again in a moment."} <a href="/">Back to the shop</a></p></section>;
}
