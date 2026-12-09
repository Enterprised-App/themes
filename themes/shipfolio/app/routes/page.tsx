import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Appear, Words } from "../components/animate";
import { meta as pageMeta } from "../components/ui";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const page = context.store.pages?.find((p) => p.slug === params.slug);
	if (!page) throw data("Not found", { status: 404 });
	return { page, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`${data.page.title} · ${data.name}`, data.page.body?.[0]?.slice(0, 155) ?? data.page.title) : []);

export default function InfoPage() {
	const { page } = useLoaderData<typeof loader>();
	return (
		<div className="container-page pt-13 pb-26 md:pt-21 md:pb-32 lg:pt-26 lg:pb-43">
			<Words as="h1" onLoad text={page.title} className="text-section" />
			<Appear delay={0.4} className="text-prose mt-10 grid max-w-[680px] gap-6">
				{page.html ? <div dangerouslySetInnerHTML={{ __html: page.html }} /> : page.body?.map((para, i) => <p key={i}>{para}</p>)}
			</Appear>
		</div>
	);
}
