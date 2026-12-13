import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Fade, Title } from "../components/animate";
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
		<>
			<header className="cell border-b border-rule py-16 text-center md:py-24"><h1 className="text-big"><Title onLoad mode="chars" parts={[{ text: page.title }]} /></h1></header>
			<Fade delay={0.3} className="cell border-b border-rule py-14 md:py-20">
				<div className="mx-auto grid max-w-[680px] gap-6 text-[17px] leading-[1.65] text-ash [&_a]:text-bone [&_a]:underline [&_h2]:serif [&_h2]:mt-6 [&_h2]:text-[28px] [&_h2]:text-bone">
					{page.html ? <div className="grid gap-5" dangerouslySetInnerHTML={{ __html: page.html }} /> : page.body?.map((para, i) => <p key={i}>{para}</p>)}
				</div>
			</Fade>
		</>
	);
}
