// Nudge theme: a leads website. Layout comes from @enterprised/commerce/leads.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import { leadsShell } from "@enterprised/commerce/leads";
import type { Route } from "./+types/root";
import { theme } from "./theme";
import base from "@enterprised/commerce/leads/base.css?url";
import css from "./theme.css?url";

const font = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Fragment+Mono&display=swap";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: font }, { rel: "stylesheet", href: base }, { rel: "stylesheet", href: css }];
export const loader = rootLoader;
const Shell = leadsShell(theme);

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={theme} shell={Shell}>{children}</StoreDocument>;
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return <div className="wrap lead-narrow lead-prose"><h1>{notFound ? "Page not found" : "Something went wrong"}</h1><p>{notFound ? "That page doesn't exist or has moved." : "Please try again in a moment."}</p><p><Link className="lead-btn" to="/">Back to the home page</Link></p></div>;
}
