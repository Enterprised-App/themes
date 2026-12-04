// /track: order tracking on its own page (Delhivery). A theme's routes/track.tsx re-exports this module.
import { Link, type MetaFunction } from "react-router";
import { TrackOrder } from "../delivery";
import { storeFromMatches } from "../document";

export const meta: MetaFunction = ({ matches }) => [{ title: `Track your order · ${storeFromMatches(matches).name}` }, { name: "description", content: "Enter the tracking number from your shipping email or SMS to see where your parcel is." }];

export default function Track() {
	return (
		<main className="page page-narrow">
			<h1>Track your order</h1>
			<p className="lead">Enter the tracking number from your shipping email or SMS. It updates as the courier scans your parcel.</p>
			<TrackOrder className="track-form" label="Tracking number" labelClassName="co-sr" autoFocus />
			<p className="muted">Can't find it? <Link to="/pages/contact">Contact us</Link> with your order number, or <Link to="/">keep shopping</Link>.</p>
		</main>
	);
}
