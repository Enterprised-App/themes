// /pages/:slug: about, privacy, terms and any other page the owner adds.
import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const page = context.store.pages?.find((p) => p.slug === params.slug);
	if (!page) throw data("Not found", { status: 404 });
	return { page, storeName: context.store.name };
}
export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `${data.page.title} · ${data.storeName}` }, { name: "description", content: data.page.body?.[0]?.slice(0, 155) ?? "" }] : [];

export default function InfoPage() {
	const { page } = useLoaderData<typeof loader>();
	return (
		<div className="wrap lead-narrow lead-prose">
			<h1>{page.title}</h1>
			{page.html ? <div dangerouslySetInnerHTML={{ __html: page.html }} /> : page.body?.map((para, i) => <p key={i}>{para}</p>)}
		</div>
	);
}
