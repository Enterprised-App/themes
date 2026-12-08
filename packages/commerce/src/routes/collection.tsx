// /c/:collection: the entries of one of the store's own collections. 404 until it has entries.
import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { CollectionForm, CollectionList } from "../collections";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const col = context.store.collections?.find((c) => c.id === params.collection && c.page);
	const entries = col ? context.store.entries?.[col.id] ?? [] : [];
	if (!col || (!entries.length && !col.form)) throw data("Not found", { status: 404 });
	return { col, entries, storeName: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `${data.col.name} · ${data.storeName}` }, { name: "description", content: `${data.col.name} from ${data.storeName}.` }] : [];

export default function CollectionPage() {
	const { col, entries } = useLoaderData<typeof loader>();
	return (
		<main className="page">
			<h1>{col.name}</h1>
			{entries.length > 0 && <CollectionList col={col} entries={entries} />}
			{col.form && <section aria-label="Add yours"><h2>Add yours</h2><CollectionForm col={col} /></section>}
		</main>
	);
}
