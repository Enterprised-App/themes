import { TrackOrder, storeFromMatches } from "@enterprised/commerce";
import type { Route } from "./+types/track";

export const meta: Route.MetaFunction = ({ matches }) => [{ title: `Track your order · ${storeFromMatches(matches).name}` }];

export default function Track() {
	return (
		<main className="narrow">
			<h1>Track your order</h1>
			<p className="muted">Enter the tracking number from your shipping email or SMS.</p>
			<TrackOrder className="ship-form" label="Tracking number" labelClassName="sr-only" autoFocus />
		</main>
	);
}
