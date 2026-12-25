// The HTML document every theme shares: head, the store owner's custom CSS, the cart. A theme's root.tsx exports
// `loader = rootLoader` and a Layout that renders <StoreDocument shell={TheirShell}>.
import { useEffect, useRef, type ReactNode } from "react";
import { Links, Meta, Scripts, ScrollRestoration, useLocation, useRouteLoaderData, type LoaderFunctionArgs } from "react-router";
import { CartProvider, useCart } from "./cart";
import { HomeCollections } from "./collections";
import { MembersStrip } from "./members";
import { Promos } from "./promos";
import { PreviewBar } from "./content";
import { SHARED_CSS, StoreStyles } from "./styles";
import type { CartStyle, StoreData } from "./types";

type RootData = { store: StoreData; customCss: string; preview: boolean };
/** The badge always shows on a theme's own preview; on a real store only when its owner turns it on. */
export const rootLoader = ({ context }: LoaderFunctionArgs): RootData => ({ store: { ...context.store, badge: context.store.badge || context.preview }, customCss: context.customCss, preview: context.preview });
/** True on the theme's own preview site; false on real stores. */
export const usePreview = () => (useRouteLoaderData("root") as RootData).preview;

/** The store's data, anywhere under the root route. */
export const useStore = (): StoreData => (useRouteLoaderData("root") as RootData).store;
/** The store's data inside a route's meta function. */
/** Title and description for a theme's own preview site, so it can rank for the theme's name. Null on a real store. */
export const previewHead = (matches: readonly unknown[], themeName: string) =>
	(matches[0] as { loaderData: RootData }).loaderData.preview
		? [{ title: `${themeName} theme: free online store theme | Enterprised` }, { name: "description", content: `${themeName} is a free online store theme from Enterprised, built for Indian checkout. Preview it live, then open your own store with it.` }]
		: null;
export const storeFromMatches = (matches: readonly unknown[]): StoreData => ((matches[0] as { loaderData: RootData }).loaderData).store;

/** For a store that sells in more than one currency: the shopper picks theirs. Their pick is a cookie the store worker reads (currency.ts). Styles are inline so it looks the same in every theme. */
function CurrencySwitch({ store }: { store: StoreData }) {
	const options = [store.baseCurrency ?? store.currency, ...(store.currencies ?? [])];
	if (options.length < 2) return null;
	return (
		<label style={{ position: "fixed", left: 12, bottom: 12, zIndex: 40, font: "14px/1.2 system-ui,sans-serif", background: "#fff", color: "#111", border: "1px solid #ddd", borderRadius: 999, padding: "6px 10px", boxShadow: "0 1px 4px rgba(0,0,0,.12)" }}>
			<span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Currency</span>
			<select value={store.currency} aria-label="Currency" style={{ font: "inherit", background: "transparent", border: 0, cursor: "pointer" }}
				onChange={(e) => { document.cookie = `cur=${e.target.value}; path=/; max-age=31536000; samesite=lax`; location.reload(); }}>
				{options.map((c) => <option key={c} value={c}>{c}</option>)}
			</select>
		</label>
	);
}

/** theme: the theme's id and name, for the bar on its preview site. cart: the theme's default for Add to cart; the store's own setting wins. */
export function StoreDocument({ children, shell: Shell, theme, cart = "drawer" }: { children: ReactNode; theme: { id: string; name: string }; shell: (props: { store: StoreData; children: ReactNode }) => ReactNode; cart?: CartStyle }) {
	const data = useRouteLoaderData("root") as RootData | undefined;
	const { pathname } = useLocation();
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<style>{SHARED_CSS}</style>
				<Links />
				{data && <StoreStyles css={data.customCss} />}
			</head>
			<body>
				{data ? <CartProvider products={data.store.products} style={data.store.cart ?? cart}>{data.preview && <PreviewBar theme={theme.id} name={theme.name} />}<Promos store={data.store} /><Shell store={data.store}>{children}{pathname === "/" && <HomeCollections store={data.store} />}</Shell><MembersStrip store={data.store} /><CurrencySwitch store={data.store} /></CartProvider> : children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

/** For a theme's cart drawer: focuses its close button on open, returns focus to #open-cart on close, Escape closes. */
export function useCartDrawer() {
	const cart = useCart();
	const closeRef = useRef<HTMLButtonElement>(null);
	const opened = useRef(false);
	useEffect(() => {
		if (cart.open) { opened.current = true; closeRef.current?.focus(); }
		else if (opened.current) document.getElementById("open-cart")?.focus();
		if (!cart.open) return;
		const esc = (e: KeyboardEvent) => { if (e.key === "Escape") cart.setOpen(false); };
		addEventListener("keydown", esc);
		return () => removeEventListener("keydown", esc);
	}, [cart.open]); // eslint-disable-line react-hooks/exhaustive-deps
	return { cart, closeRef, drawerProps: { id: "cart", "aria-label": "Cart", "aria-hidden": !cart.open, inert: !cart.open } };
}
