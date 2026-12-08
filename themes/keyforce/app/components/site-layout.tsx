import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { Footer } from "./footer";
import { Nav } from "./nav";
import { WhatsApp } from "./whatsapp";

export function SiteLayout({ children }: { children: ReactNode }) {
	const { pathname } = useLocation();
	return (
		<>
			<Nav />
			{/* Keyed so entrance animations replay between pages. */}
			<main key={pathname}>{children}</main>
			<Footer />
			<WhatsApp />
		</>
	);
}
