// Header, cart drawer and footer for the motion themes.
import { AnimatePresence } from "motion/react";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { useCart } from "../cart";
import { PreviewBar, StoreFooter } from "../content";
import { usePreview, useCartDrawer } from "../document";
import { money, productHref, type StoreData } from "../types";
import { m, MotionRoot, tap } from "./ui";

export type ThemeConfig = { id: string; name: string; hero: "center" | "split" | "spotlight" };

export function motionShell(theme: ThemeConfig) {
	return function Shell({ store, children }: { store: StoreData; children: ReactNode }) {
		const cart = useCart();
		const preview = usePreview();
		return (
			<MotionRoot>
				{preview && <PreviewBar theme={theme.id} name={theme.name} />}
				<header className="top">
					<div className="wrap top-in">
						<Link className="logo" to="/">{store.name}</Link>
						<nav className="nav" aria-label="Main">
							<NavLink to="/" end>Shop</NavLink>
							{store.pages?.some((p) => p.slug === "about") && <NavLink to="/pages/about">About</NavLink>}
							{store.posts?.length ? <NavLink to="/blog">Journal</NavLink> : null}
							<NavLink to="/track">Track order</NavLink>
						</nav>
						<m.button {...tap} className="cart-btn" id="open-cart" aria-controls="cart" aria-expanded={cart.open} onClick={() => cart.setOpen(true)}>
							Cart <m.span key={cart.count} className="count" initial={{ scale: 0.6 }} animate={{ scale: 1 }}>{cart.count}</m.span>
						</m.button>
					</div>
				</header>
				{children}
				<div className="wrap"><StoreFooter store={store} theme={theme.id} /></div>
				<Drawer currency={store.currency} />
			</MotionRoot>
		);
	};
}

function Drawer({ currency }: { currency: string }) {
	const { cart, closeRef, drawerProps } = useCartDrawer();
	return (
		<>
			<AnimatePresence>{cart.open && <m.div key="scrim" className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)} />}</AnimatePresence>
			<m.aside className="drawer" {...drawerProps} initial={false} animate={{ x: cart.open ? 0 : "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
				<div className="drawer-head"><h2>Your cart</h2><button ref={closeRef} className="btn btn-plain btn-sm" onClick={() => cart.setOpen(false)}>Close</button></div>
				<ul className="lines">
					<AnimatePresence initial={false}>
						{cart.lines.map(({ product: p, qty, amount }) => (
							<m.li key={p.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}>
								{p.image && <img src={p.image} alt="" />}
								<span><Link to={productHref(p)} onClick={() => cart.setOpen(false)}>{p.name}</Link><small>{money(amount, currency)}</small></span>
								<span className="qty"><button aria-label={`One fewer ${p.name}`} onClick={() => cart.set(p.id, qty - 1)}>−</button><output>{qty}</output><button aria-label={`One more ${p.name}`} onClick={() => cart.set(p.id, qty + 1)}>+</button></span>
							</m.li>
						))}
					</AnimatePresence>
				</ul>
				{cart.lines.length === 0 ? (
					<div className="empty"><p className="muted">Your cart is empty.</p><Link className="btn btn-wide" to="/" onClick={() => cart.setOpen(false)}>Browse products</Link></div>
				) : (
					<div><p className="total"><span>Total</span><span>{money(cart.total, currency)}</span></p><p className="muted small">Shipping and any discount are worked out at checkout.</p><Link className="btn btn-wide" to="/checkout" onClick={() => cart.setOpen(false)}>Checkout</Link></div>
				)}
			</m.aside>
		</>
	);
}
