import { Checkout, storeFromMatches, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/checkout";

export const meta: Route.MetaFunction = ({ matches }) => [{ title: `Checkout / ${storeFromMatches(matches).name}` }, { name: "robots", content: "noindex" }];

export default function CheckoutPage() {
	return <div className="page"><Checkout store={useStore()} /></div>;
}
