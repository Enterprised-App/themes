import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { useStore } from "@enterprised/commerce";
import type { ReactNode } from "react";

/** The sidebar, search and theme toggle around every docs page. The store's name is the title. */
export function SiteShell({ tree, children }: { tree: Parameters<typeof DocsLayout>[0]["tree"]; children: ReactNode }) {
	const store = useStore();
	return <DocsLayout tree={tree} nav={{ title: store.name }}>{children}</DocsLayout>;
}
