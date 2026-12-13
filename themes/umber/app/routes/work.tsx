import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { PageHead } from "../components/page-head";
import { meta as pageMeta, RowHead } from "../components/ui";
import { WorksGrid } from "../components/works";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Work · ${s.name}`, s.portfolio?.workIntro ?? `Selected projects by ${s.name}.`);
};

export default function Work() {
	const { p, projects } = useSite();
	return (
		<>
			<PageHead title="Selected Works" left={p.label} right={`${projects.length} projects`} />
			{p.workIntro && <RowHead label="Index" note={p.workIntro} />}
			<WorksGrid items={projects} />
		</>
	);
}
