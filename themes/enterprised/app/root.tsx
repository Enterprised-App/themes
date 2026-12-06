// Enterprised theme: clean neutral storefront, yellow call to action. Layout: header with cart, footer, cart drawer.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { money, BuiltWithBadge, productHref, PageLinks, rootLoader, StoreDocument, useCart, useCartDrawer, type StoreData } from "@enterprised/commerce";
import type { Route } from "./+types/root";
import css from "./theme.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={{ id: "enterprised", name: "Enterprised" }} shell={Shell}>{children}</StoreDocument>;
}

function Shell({ store, children }: { store: StoreData; children: React.ReactNode }) {
	return (
		<>
			<div className="container">
				<Header store={store} />
				{children}
				<footer className="footer"><span>© {new Date().getFullYear()} {store.name}</span><Link to="/track">Track your order</Link> <PageLinks store={store} /></footer>
				{store.badge && <p style={{ display: "flex", justifyContent: "center", margin: 0, padding: "0 16px 24px" }}><BuiltWithBadge /></p>}
			</div>
			<Drawer currency={store.currency} />
		</>
	);
}

function Header({ store }: { store: StoreData }) {
	const cart = useCart();
	return (
		<header className="header">
			<Link className="brand" to="/">{store.name}</Link>
			<nav className="nav" aria-label="Store">
				<Link to="/">Shop</Link>
				<Link to="/track">Track order</Link>
				<button className="cart-btn" id="open-cart" aria-controls="cart" aria-expanded={cart.open} onClick={() => cart.setOpen(true)}>
					<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
					<span>Cart</span><span className="count" aria-label="items">{cart.count}</span>
				</button>
			</nav>
		</header>
	);
}

function Drawer({ currency }: { currency: string }) {
	const { cart, closeRef, drawerProps } = useCartDrawer();
	const fmt = (n: number) => money(n, currency);
	return (
		<>
			<div className="scrim" hidden={!cart.open} onClick={() => cart.setOpen(false)} />
			<aside className={`drawer${cart.open ? " open" : ""}`} {...drawerProps}>
				<div className="drawer-head"><h2>Your cart</h2><button ref={closeRef} className="icon-btn" aria-label="Close cart" onClick={() => cart.setOpen(false)}>✕</button></div>
				<ul className="lines">
					{cart.lines.map(({ product: p, qty, amount }) => (
						<li key={p.id}>
							<img alt="" src={p.image} hidden={!p.image} />
							<div>
								<Link to={productHref(p)} onClick={() => cart.setOpen(false)}>{p.name}</Link>
								<span className="muted">{fmt(amount)}</span>
								<span className="qty qty-sm"><button aria-label="Fewer" onClick={() => cart.set(p.id, qty - 1)}>−</button><span>{qty}</span><button aria-label="More" onClick={() => cart.set(p.id, qty + 1)}>+</button></span>
							</div>
							<button className="icon-btn" aria-label={`Remove ${p.name}`} onClick={() => cart.set(p.id, 0)}>✕</button>
						</li>
					))}
				</ul>
				{cart.lines.length === 0 ? <p className="muted">Your cart is empty.</p> : (
					<div className="drawer-foot">
						<p className="total"><span>Total</span><span className="price">{fmt(cart.total)}</span></p>
						<Link className="btn btn-block" to="/checkout" onClick={() => cart.setOpen(false)}>Checkout</Link>
					</div>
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
	return (
		<section className="empty">
			<h1>{notFound ? "Page not found" : "Something went wrong"}</h1>
			<p className="muted">{notFound ? "That page doesn't exist." : "Please try again in a moment."}</p>
			<a className="btn" href="/">Back to the shop</a>
		</section>
	);
}
