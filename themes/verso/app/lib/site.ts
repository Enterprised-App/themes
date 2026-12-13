// What the template's pages read: the store's data (store.json), with a default for everything an owner leaves out.
import { useStore, type PortfolioConfig, type PortfolioProject } from "@enterprised/commerce";

export type Project = PortfolioProject;

export function useSite() {
	const store = useStore();
	const p: PortfolioConfig = store.portfolio ?? { projects: [] };
	return { store, p, projects: p.projects ?? [], contact: store.contact ?? {}, hasBlog: !!store.posts?.length };
}

export const date = (d: string) => new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
