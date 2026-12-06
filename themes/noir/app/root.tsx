// Noir theme: black, bold, high contrast. Layout: bar with cart, footer, cart drawer.
import { isRouteErrorResponse, Outlet, Link } from "react-router";
import { money, BuiltWithBadge, PageLinks, rootLoader, StoreDocument, useCart, useCartDrawer, type StoreData } from "@enterprised/commerce";
import type { Route } from "./+types/root";
import css from "./theme.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={{ id: "noir", name: "Noir" }} shell={Shell}>{children}</StoreDocument>;
}

function Shell({ store, children }: { store: StoreData; children: React.ReactNode }) {
	const cart = useCart();
	return (
		<>
			<header className="bar"><Link className="logo" to="/">{store.name}</Link><button className="cart-btn" id="open-cart" aria-controls="cart" aria-expanded={cart.open} onClick={() => cart.setOpen(true)}>CART [{cart.count}]</button></header>
			{children}
			<footer className="foot"><span>© {new Date().getFullYear()} {store.name} / ALL PRICES IN {store.currency}</span> <Link to="/track">Track your order</Link> <PageLinks store={store} /></footer>
				{store.badge && <p style={{ display: "flex", justifyContent: "center", margin: 0, padding: "0 16px 24px" }}><BuiltWithBadge /></p>}
			<Drawer currency={store.currency} />
		</>
	);
}

function Drawer({ currency }: { currency: string }) {
	const { cart, closeRef, drawerProps } = useCartDrawer();
	return (
		<aside className={`drawer${cart.open ? " open" : ""}`} {...drawerProps}>
			<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2>Cart</h2><button ref={closeRef} className="cart-btn" onClick={() => cart.setOpen(false)}>CLOSE</button></div>
			<ul className="lines">
				{cart.lines.map(({ product: p, qty, amount }) => (
					<li key={p.id}><span>{p.name} × {qty}</span><span>{money(amount, currency)} <button aria-label={`Remove ${p.name}`} onClick={() => cart.set(p.id, 0)}>✕</button></span></li>
				))}
			</ul>
			<div className="total"><span>TOTAL</span><span>{money(cart.total, currency)}</span></div>
			{cart.lines.length > 0 && <Link className="btn" to="/checkout" onClick={() => cart.setOpen(false)}>Checkout</Link>}
		</aside>
	);
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return <div className="page"><h1 className="big">{notFound ? "Not found" : "Something went wrong"}</h1><p><a href="/">Back to the shop</a></p></div>;
}
