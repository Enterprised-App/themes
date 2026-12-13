// Verso: an editorial studio website. Every component and page lives in this template; the content comes from the store's store.json.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/inter";
import "@fontsource-variable/baskervville";
import "@fontsource-variable/geist";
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
		<div className="container-page pt-40 pb-32">
			<h1 className="text-display">{notFound ? "Page not found." : "Something went wrong."}</h1>
			<Link to="/" className="text-label mt-10 inline-block underline underline-offset-4">Back home</Link>
		</div>
	);
}
