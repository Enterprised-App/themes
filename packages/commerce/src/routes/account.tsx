// /account: sign in with an emailed code. 404 unless the owner turned sign in on.
import { data, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Account } from "../members";

export function loader({ context }: LoaderFunctionArgs<AppLoadContext>) {
	if (context.store.members?.accounts !== true) throw data("Not found", { status: 404 });
	return { storeName: context.store.name, newsletter: context.store.members?.newsletter === true };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `Sign in · ${data.storeName}` }, { name: "robots", content: "noindex" }] : [];

export default function AccountPage() {
	const { newsletter } = useLoaderData<typeof loader>();
	return <Account newsletter={newsletter} />;
}
