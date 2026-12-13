import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { Commission, Footer } from "./footer";
import { Nav } from "./nav";

/** Every page sits inside one hairline frame, like a printed specimen sheet. */
export function SiteLayout({ children }: { children: ReactNode }) {
	const { pathname } = useLocation();
	return (
		<div className="overflow-x-clip px-3 pt-3 pb-3 md:px-5 md:pt-5 lg:px-[42px] lg:pb-5">
			<div className="frame border-y">
				<Nav />
				{/* Keyed so entrance animations replay between pages. */}
				<main key={pathname}>{children}</main>
				{pathname !== "/contact" && <Commission />}
				<Footer />
			</div>
		</div>
	);
}
