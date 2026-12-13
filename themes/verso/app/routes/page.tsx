import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Rise } from "../components/animate";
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
		<div className="container-page pt-32 pb-24 md:pt-40 md:pb-32">
			<Rise y={80}><h1 className="text-display">{page.title}</h1></Rise>
			<Rise y={40} delay={0.2} className="mt-12 grid max-w-[680px] gap-6 text-[17px] leading-[1.55] tracking-[-0.02em] text-[#333] md:text-[18px] [&_a]:underline [&_h2]:mt-6 [&_h2]:text-[24px] [&_h2]:font-semibold [&_h2]:text-ink">
				{page.html ? <div className="grid gap-5" dangerouslySetInnerHTML={{ __html: page.html }} /> : page.body?.map((para, i) => <p key={i}>{para}</p>)}
			</Rise>
		</div>
	);
}
