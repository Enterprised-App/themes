import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Closing, Faq, Journal } from "../components/home/extras";
import { Hero } from "../components/home/hero";
import { Process } from "../components/home/process";
import { Projects } from "../components/home/projects";
import { Services } from "../components/home/services";
import { Statement } from "../components/home/statement";
import { Testimonials } from "../components/home/testimonials";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(s.tagline ? `${s.name}: ${s.tagline}` : s.name, s.intro ?? s.tagline ?? s.name);
};

export default function Home() {
	const { projects } = useSite();
	return (
		<>
			<Hero />
			<Statement />
			<Projects items={projects.slice(0, 4)} />
			<Services />
			<Process />
			<Testimonials />
			<Faq />
			<Journal />
			<Closing />
		</>
	);
}
