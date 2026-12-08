import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Cta } from "../components/cta";
import { Faq } from "../components/faq";
import { BuiltFor } from "../components/home/built-for";
import { Integrations, Logos, Pricing } from "../components/home/extras";
import { Hero } from "../components/home/hero";
import { LeadHero } from "../components/lead-hero";
import { Operations, Reports, Training } from "../components/home/showcase";
import { Stories } from "../components/home/stories";
import { Stats } from "../components/stats";
import { meta as pageMeta } from "../components/ui";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(s.tagline ? `${s.name} | ${s.tagline}` : s.name, s.intro ?? s.tagline ?? s.name);
};

export default function Home() {
	return (
		<>
			<Hero />
			<Logos />
			<BuiltFor />
			<Operations />
			<Reports />
			<Training />
			<Stats />
			<Stories />
			<Integrations />
			<Pricing />
			<Faq />
			<LeadHero as="h2" id="quote" eyebrow="Get started" title="Ready to put AI to work?" lead="Book a free 30-minute call. We’ll map your biggest AI opportunities and show you exactly where to start." />
			<Cta />
		</>
	);
}
