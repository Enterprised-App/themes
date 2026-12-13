import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { AboutBand } from "../components/home/about";
import { Hero } from "../components/home/hero";
import { meta as pageMeta, RowHead } from "../components/ui";
import { WorksGrid } from "../components/works";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(s.tagline ? `${s.name}: ${s.tagline}` : s.name, s.intro ?? s.tagline ?? s.name);
};

export default function Home() {
	const { projects } = useSite();
	const years = projects.map((x) => Number.parseInt(x.year ?? "", 10)).filter((y) => !Number.isNaN(y));
	const range = years.length ? `${Math.min(...years)} — ${Math.max(...years)}` : undefined;
	return (
		<>
			<Hero />
			{projects.length > 0 && (
				<section aria-label="Selected works">
					<RowHead label="Selected works" note={range} />
					<WorksGrid items={projects.slice(0, 4)} />
				</section>
			)}
			<AboutBand />
		</>
	);
}
