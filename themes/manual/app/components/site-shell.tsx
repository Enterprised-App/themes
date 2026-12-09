import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { useStore } from "@enterprised/commerce";
import type { ReactNode } from "react";

/** The sidebar, search and theme toggle around every docs page. The store's name is the title. */
export function SiteShell({ tree, children }: { tree: Parameters<typeof DocsLayout>[0]["tree"]; children: ReactNode }) {
	const store = useStore();
	return <DocsLayout tree={tree} nav={{ title: <span className="manual-brand"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4Zm8 1v15"/></svg>{store.name}</span> }}>{children}</DocsLayout>;
}
