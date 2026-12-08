// Manual: a documentation website built on Fumadocs. Every component and page lives in this template; the content comes from the
// store's pages (written in the admin's editor) and its store.json.
import { isRouteErrorResponse, Link, Outlet } from "react-router";
import { RootProvider } from "fumadocs-ui/provider/react-router";
import { rootLoader, StoreDocument } from "@enterprised/commerce";
import type { Route } from "./+types/root";
import { theme } from "./theme";
import css from "./app.css?url";

export const links: Route.LinksFunction = () => [{ rel: "stylesheet", href: css }];
export const loader = rootLoader;

export function Layout({ children }: { children: React.ReactNode }) {
	return <StoreDocument theme={theme} shell={({ children: page }) => <RootProvider theme={{ defaultTheme: "light", enableSystem: false }}>{page}</RootProvider>}>{children}</StoreDocument>;
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const notFound = isRouteErrorResponse(error) && error.status === 404;
	return (
		<main className="mx-auto max-w-xl p-8 text-center">
			<h1 className="text-3xl font-semibold">{notFound ? "Page not found" : "Something went wrong"}</h1>
			<Link to="/" className="mt-4 inline-block underline">Back to the docs</Link>
		</main>
	);
}
