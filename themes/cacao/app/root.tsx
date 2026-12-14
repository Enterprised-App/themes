// Cacao theme. Layout: header, the page, footer, cart drawer.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { money, productHref, rootLoader, StoreDocument, StoreFooter, useCart, useCartDrawer, type StoreData } from "@enterprised/commerce";
import type { Route } from "./+types/root";
import { Search } from "./components/search";
import css from "./theme.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={{ id: "cacao", name: "Cacao" }} shell={Shell}>{children}</StoreDocument>;
}

function Shell({ store, children }: { store: StoreData; children: React.ReactNode }) {
	return (
		<>
			<Header store={store} />
			<div className="container">
				{children}
				<StoreFooter store={store} theme="cacao" />
			</div>
			<Drawer currency={store.currency} />
		</>
	);
}

function Header({ store }: { store: StoreData }) {
	const page = (slug: string) => store.pages?.find((p) => p.slug === slug);
	const others: [string, string][] = [
		...(store.posts?.length ? [["Blog", "/blog"] as [string, string]] : []),
		...["about", "returns", "contact"].flatMap((slug) => (page(slug) ? [[page(slug)!.title, `/pages/${slug}`] as [string, string]] : [])),
	];
	return (
		<>
			{store.intro && <p className="notice">{store.intro}</p>}
			<div className="topbar">
				<header className="header">
					<Link className="brand" to="/">{store.name}</Link>
					<nav className="nav links" aria-label="Store">
						<Link to="/">Products</Link>
						<Link to="/track">Track</Link>
						{page("contact") && <Link to="/pages/contact">Contact</Link>}
						{others.length > 0 && (
							<div className="menu">
								<button type="button" aria-haspopup="true">Others</button>
								<ul>{others.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
							</div>
						)}
					</nav>
					<Search />
					<CartButton />
				</header>
			</div>
		</>
	);
}

function CartButton() {
	const cart = useCart();
	return (
		<button className="cart-btn" id="open-cart" aria-controls="cart" aria-expanded={cart.open} onClick={() => cart.setOpen(true)}>
			<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" /></svg>
			<span>Cart</span><span className="count" aria-label="items">{cart.count}</span>
		</button>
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
