// The HTML document every theme shares: head, the store owner's custom CSS, the cart. A theme's root.tsx exports
// `loader = rootLoader` and a Layout that renders <StoreDocument shell={TheirShell}>.
import { useEffect, useRef, type ReactNode } from "react";
import { Links, Meta, Scripts, ScrollRestoration, useRouteLoaderData, type LoaderFunctionArgs } from "react-router";
import { CartProvider, useCart } from "./cart";
import { StoreStyles } from "./styles";
import type { StoreData } from "./types";

type RootData = { store: StoreData; customCss: string; preview: boolean };
export const rootLoader = ({ context }: LoaderFunctionArgs): RootData => ({ store: context.store, customCss: context.customCss, preview: context.preview });
/** True on the theme's own preview site; false on real stores. */
export const usePreview = () => (useRouteLoaderData("root") as RootData).preview;

/** The store's data, anywhere under the root route. */
export const useStore = (): StoreData => (useRouteLoaderData("root") as RootData).store;
/** The store's data inside a route's meta function. */
export const storeFromMatches = (matches: readonly unknown[]): StoreData => ((matches[0] as { loaderData: RootData }).loaderData).store;

export function StoreDocument({ children, shell: Shell }: { children: ReactNode; shell: (props: { store: StoreData; children: ReactNode }) => ReactNode }) {
	const data = useRouteLoaderData("root") as RootData | undefined;
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
				{data && <StoreStyles css={data.customCss} />}
			</head>
			<body>
				{data ? <CartProvider products={data.store.products}><Shell store={data.store}>{children}</Shell></CartProvider> : children}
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
