import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Appear, Words } from "../components/animate";
import { ProjectGrid } from "../components/project-card";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Work · ${s.name}`, `Selected projects by ${s.name}.`);
};

export default function Work() {
	const { p, projects } = useSite();
	return (
		<div className="container-page pt-13 pb-18 md:pt-21 md:pb-24 lg:pt-26 lg:pb-30">
			{p.label && <Appear delay={0.1} y={10} duration={0.8}><p className="text-label">{p.label}</p></Appear>}
			<Words as="h1" onLoad text="Selected work" className="text-hero mt-8" />
			{p.workIntro && <Appear delay={0.45} className="mt-8 max-w-[620px]"><h2 className="text-title">{p.workIntro}</h2></Appear>}
			<div className="mt-10 md:mt-14 lg:mt-18"><ProjectGrid items={projects} /></div>
		</div>
	);
}
