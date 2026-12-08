// The store's own collections (testimonials, team, FAQs…): a list for /c/<id> and a section for the home page.
// Every value is the owner's text: React escapes it, only web addresses become links or pictures, and nothing is ever HTML.
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { StoreData } from "./types";

export type Collection = NonNullable<StoreData["collections"]>[number];
type Entry = Record<string, string | number | boolean>;

const web = (v: unknown): v is string => typeof v === "string" && /^https?:\/\/[^\s]+$/i.test(v);
const shown = (c: Collection, e: Entry) => c.fields.filter((f) => f.key !== c.titleField && e[f.key] !== undefined && e[f.key] !== "" && !(f.type === "boolean" && e[f.key] === false));

function EntryCard({ col, entry }: { col: Collection; entry: Entry }) {
	const image = col.fields.find((f) => f.type === "image" && web(entry[f.key]));
	return (
		<li className="c-card">
			{image && <img src={entry[image.key] as string} alt="" loading="lazy" />}
			<h3>{String(entry.title ?? "")}</h3>
			{shown(col, entry).filter((f) => f !== image).map((f) => {
				const v = entry[f.key];
				if (f.type === "boolean") return <p key={f.key} className="c-flag">{f.label}</p>;
				if (f.type === "url") return web(v) ? <p key={f.key}><a href={v} rel="noopener nofollow ugc" target="_blank">{f.label}</a></p> : null;
				if (f.type === "image") return null;
				return <p key={f.key} className={f.type === "longtext" ? "c-long" : "c-short"}>{f.type === "text" || f.type === "select" ? <><span className="c-label">{f.label}: </span>{String(v)}</> : String(v)}</p>;
			})}
		</li>
	);
}

export function CollectionList({ col, entries }: { col: Collection; entries: Entry[] }) {
	return <ul className="c-grid">{entries.map((e) => <EntryCard key={String(e.id)} col={col} entry={e} />)}</ul>;
}

/** Collections the owner chose to show on the home page. */
export function HomeCollections({ store }: { store: StoreData }) {
	const list = (store.collections ?? []).filter((c) => c.home && store.entries?.[c.id]?.length);
	if (!list.length) return null;
	return (
		<>
			{list.map((c) => (
				<section key={c.id} className="page c-home" aria-label={c.name}>
					<h2>{c.name}</h2>
					<CollectionList col={c} entries={store.entries![c.id].slice(0, 6)} />
					{c.page && <p><Link to={`/c/${c.id}`}>See all {c.name.toLowerCase()}</Link></p>}
				</section>
			))}
		</>
	);
}

/** Footer links to the collections that have a page of their own. */
export const collectionLinks = (store: StoreData) => (store.collections ?? []).filter((c) => c.page && (store.entries?.[c.id]?.length || c.form));

/** A form for visitors to add an entry. It posts to /api/forms/<id>; the owner approves each one before it shows anywhere. */
export function CollectionForm({ col }: { col: Collection }) {
	const uid = useId();
	const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });
	async function send(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		setState({ status: "sending" });
		try {
			const res = await fetch(`/api/forms/${col.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
			const body = (await res.json().catch(() => ({}))) as { error?: string };
			if (!res.ok) return setState({ status: "error", message: res.status === 503 ? "This is a preview, so nothing is collected here." : body.error ?? "Something went wrong. Please try again." });
			form.reset();
			setState({ status: "sent" });
		} catch { setState({ status: "error", message: "Could not send. Check your connection and try again." }); }
	}
	if (state.status === "sent") return <div className="c-form" role="status"><p>Thank you. We will review it before it is shown.</p></div>;
	return (
		<form className="c-form" onSubmit={send}>
			{col.fields.map((f) => {
				const id = `${uid}${f.key}`;
				return (
					<div key={f.key}>
						<label htmlFor={id}>{f.label}{f.required ? "" : " (optional)"}</label>
						{f.type === "longtext" ? <textarea id={id} name={f.key} rows={4} required={f.required} maxLength={10000} />
							: f.type === "boolean" ? <input id={id} name={f.key} type="checkbox" />
							: f.type === "select" ? <select id={id} name={f.key} required={f.required} defaultValue="">{<option value="" disabled>Choose…</option>}{f.options?.map((o) => <option key={o} value={o}>{o}</option>)}</select>
							: <input id={id} name={f.key} type={f.type === "number" ? "number" : f.type === "url" || f.type === "image" ? "url" : "text"} step="any" required={f.required} maxLength={2000} />}
					</div>
				);
			})}
			<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
			{state.status === "error" && <p role="alert">{state.message}</p>}
			<button type="submit" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Send"}</button>
		</form>
	);
}
