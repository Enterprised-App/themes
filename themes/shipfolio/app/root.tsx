// Shipfolio: a portfolio website. Every component and page lives in this template; the content comes from the store's store.json.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/bricolage-grotesque";
import type { Route } from "./+types/root";
import { SiteLayout } from "./components/site-layout";
import { theme } from "./theme";
import css from "./app.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={theme} shell={({ children: page }) => <MotionConfig reducedMotion="user"><SiteLayout>{page}</SiteLayout></MotionConfig>}>{children}</StoreDocument>;
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return (
		<div className="container-page py-24">
			<h1 className="text-section">{notFound ? "Page not found" : "Something went wrong"}</h1>
			<Link to="/" className="mt-8 inline-block underline underline-offset-4">Back home</Link>
		</div>
	);
}
