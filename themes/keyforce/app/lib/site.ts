// What the template's pages read: the store's data (store.json), with a default for everything an owner leaves out.
import { useStore } from "@enterprised/commerce";

export function useSite() {
	const store = useStore();
	const leads = store.leads;
	return { store, name: store.name, plans: leads?.plans ?? [], faqs: store.faqs ?? [], posts: store.posts ?? [], services: leads?.services ?? [], cities: leads?.cities ?? [], pages: store.pages ?? [] };
}

const long = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const date = (d: string) => long.format(new Date(d));
export const minutes = (body: string[]) => Math.max(1, Math.round(body.join(" ").split(/\s+/).length / 200));
