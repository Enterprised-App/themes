// Halo theme: monochrome and minimal, with soft Motion reveals. Layout comes from @enterprised/commerce/motion.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import { motionShell } from "@enterprised/commerce/motion";
import type { Route } from "./+types/root";
import { theme } from "./theme";
import css from "./theme.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;
const Shell = motionShell(theme);

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument cart="page" theme={theme} shell={Shell}>{children}</StoreDocument>;
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return <main className="wrap page page-narrow"><h1>{notFound ? "Page not found" : "Something went wrong"}</h1><p className="lead">{notFound ? "That page doesn't exist or has moved." : "Please try again in a moment."}</p><p><Link className="btn" to="/">Back to the shop</Link> <Link className="btn btn-plain" to="/track">Track an order</Link></p></main>;
}
