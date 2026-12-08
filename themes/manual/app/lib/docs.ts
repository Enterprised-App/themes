// The docs of a store: its pages (written in the admin's editor, or in store.json) become a Fumadocs source.
// A page's first tag is its group in the sidebar. `docs.nav` in store.json sets the order of groups and pages; anything it
// doesn't list follows, A to Z. The theme never writes to the store: this is built per request from the store's data.
import { loader } from "fumadocs-core/source";
import { Marked } from "marked";
import type { Page, StoreData } from "@enterprised/commerce";

export type DocPage = Page & { tags?: string[]; description?: string };
export type DocsConfig = { nav?: { group: string; pages?: string[] }[]; home?: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Page text is written as plain Markdown: raw HTML in it is shown as text. (Pages from the admin's editor carry their own `html`.)
const md = new Marked({ renderer: { html: ({ text }) => esc(text) } });
const slugify = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const config = (store: StoreData) => ((store as { docs?: DocsConfig }).docs ?? {});

/** The pages that are docs: everything except the legal pages some stores keep alongside. */
export const docPages = (store: StoreData): DocPage[] => (store.pages ?? []) as DocPage[];

export function groupsOf(store: StoreData) {
	const pages = docPages(store);
	const order = config(store).nav ?? [];
	const names = [...new Set([...order.map((n) => n.group), ...pages.map((p) => p.tags?.[0] ?? "Docs")])];
	return names.map((group) => {
		const own = pages.filter((p) => (p.tags?.[0] ?? "Docs") === group);
		const listed = order.find((n) => n.group === group)?.pages ?? [];
		const first = listed.map((s) => own.find((p) => p.slug === s)).filter((p): p is DocPage => !!p);
		const rest = own.filter((p) => !listed.includes(p.slug)).sort((a, b) => a.title.localeCompare(b.title));
		return { group, pages: [...first, ...rest] };
	}).filter((g) => g.pages.length);
}

export function sourceOf(store: StoreData) {
	const groups = groupsOf(store);
	const files = [
		...groups.flatMap((g) => g.pages).map((p) => ({ type: "page" as const, path: `${p.slug}.mdx`, data: { title: p.title, description: p.description ?? "" } })),
		{ type: "meta" as const, path: "meta.json", data: { pages: groups.flatMap((g) => [`---${g.group}---`, ...g.pages.map((p) => p.slug)]) } },
	];
	return loader({ baseUrl: "/docs", source: { files } });
}

/** A page's HTML and its table of contents. html comes from the admin's editor (the owner's own content); body is plain paragraphs or Markdown. */
export function renderPage(p: DocPage) {
	const raw = p.html ?? (md.parse(p.body.join("\n\n"), { async: false }) as string);
	const toc: { title: string; url: string; depth: number }[] = [];
	const html = raw.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (_, d: string, attrs: string, inner: string) => {
		const title = inner.replace(/<[^>]+>/g, "").trim();
		const id = /id="([^"]+)"/.exec(attrs)?.[1] ?? slugify(title);
		toc.push({ title, url: `#${id}`, depth: Number(d) });
		return `<h${d}${/id="/.test(attrs) ? attrs : `${attrs} id="${id}"`}>${inner}</h${d}>`;
	});
	return { html, toc };
}

export const textOf = (p: DocPage) => esc((p.html ?? p.body.join(" ")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
