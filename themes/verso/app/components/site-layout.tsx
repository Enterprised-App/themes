import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { Footer } from "./footer";
import { MenuButton, TopNav } from "./nav";

export function SiteLayout({ children }: { children: ReactNode }) {
	const { pathname } = useLocation();
	return (
		<div className="relative overflow-x-clip">
			<TopNav />
			{/* Keyed so entrance animations replay between pages. */}
			<main key={pathname}>{children}</main>
			<Footer />
			<MenuButton />
		</div>
	);
}
