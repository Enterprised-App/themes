// Keyforce: a website for a services business. Every component and page lives in this template; the content comes from the store's store.json.
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import { MotionConfig } from "motion/react";
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import type { Route } from "./+types/root";
import { SiteLayout } from "./components/site-layout";
import css from "./app.css?url";
import { theme } from "./theme";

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
		<main className="wrap py-24 text-center">
			<h1 className="text-h2">{notFound ? "Page not found" : "Something went wrong"}</h1>
			<Link to="/" className="mt-8 inline-block underline underline-offset-4">Back home</Link>
		</main>
	);
}
