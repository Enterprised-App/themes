import { Check } from "lucide-react";
import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Reveal, Words } from "../components/animate";
import { Cta } from "../components/cta";
import { Faq } from "../components/faq";
import { Compare } from "../components/pricing/compare";
import { PricingCards } from "../components/pricing-cards";
import { meta as pageMeta } from "../components/ui";

export const meta: MetaFunction = ({ matches }) => pageMeta(`Pricing | ${storeFromMatches(matches).name}`, "Start with a fixed-scope audit, ship your first automations, then keep improving with a monthly AI partner.");

export default function Pricing() {
	return (
		<>
			<section className="wrap pt-8 lg:pt-14">
				<div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-start md:gap-10 lg:grid-cols-[560px_1fr] lg:gap-[176px]">
					<Words as="h1" text="Pick the engagement that fits where you are with AI" className="text-h2 lg:text-[56px]" />
					<Reveal delay={0.25} className="md:pt-2">
						<p className="text-[15px] leading-[1.45] text-muted">
							Start with a fixed-scope audit, ship your first automations, then keep improving with a monthly AI partner.
						</p>
						<ul className="mt-4 flex flex-wrap gap-2">
							{["Fixed-scope pricing", "No long-term lock-in"].map((chip) => (
								<li key={chip} className="flex items-center gap-2 rounded-lg bg-cream px-2.5 py-1.5 text-xs font-medium">
									<Check className="size-3.5 text-teal" />
									{chip}
								</li>
							))}
						</ul>
					</Reveal>
				</div>
				<div className="mt-10 lg:mt-16">
					<PricingCards />
				</div>
				<p className="mt-8 text-xs text-muted lg:mt-12">
					All plans include a dedicated implementation lead. Prices in USD, excluding taxes.
				</p>
			</section>

			<Compare />
			<Faq />
			<Cta />
		</>
	);
}
