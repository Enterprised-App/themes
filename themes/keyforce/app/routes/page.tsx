// /pages/<slug>: the store's own pages. "about" is the designed About page; the rest (privacy, terms…) are plain text.
import { storeFromMatches } from "@enterprised/commerce";
import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { AboutHero } from "../components/about/hero";
import { Leadership, Life } from "../components/about/people";
import { Numbers, Story, Timeline } from "../components/about/story";
import { Values } from "../components/about/values";
import { Legal } from "../components/blog/legal";
import { Cta } from "../components/cta";
import { meta as pageMeta } from "../components/ui";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const page = context.store.pages?.find((p) => p.slug === params.slug);
	if (!page) throw data("Not found", { status: 404 });
	return { page };
}

export const meta: MetaFunction<typeof loader> = ({ data, matches }) => (data ? pageMeta(`${data.page.title} | ${storeFromMatches(matches).name}`, data.page.description ?? data.page.body?.[0]?.slice(0, 155) ?? data.page.title) : []);

export default function InfoPage() {
	const { page } = useLoaderData<typeof loader>();
	if (page.slug === "about") {
		return (
			<>
				<AboutHero />
				<Story />
				<Numbers />
				<Timeline />
				<Values />
				<Life />
				<Leadership />
				<Cta />
			</>
		);
	}
	return <Legal title={page.title} html={page.html} paragraphs={page.body ?? []} />;
}
