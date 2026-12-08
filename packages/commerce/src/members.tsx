// Sign in (an emailed 6-digit code, no passwords) and the newsletter box. The platform does the work behind /api/members/* and
// /api/newsletter (server.ts); the session lives in an HttpOnly cookie, so nothing here can read or leak it.
import { useEffect, useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { StoreData } from "./types";

type Member = { id: string; email: string; name: string; subscribed: boolean };

async function call<T = Record<string, unknown>>(path: string, body?: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
	try {
		const res = await fetch(path, body === undefined ? undefined : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
		const data = (await res.json().catch(() => ({}))) as T & { error?: string };
		return { ok: res.ok, data: res.status === 503 ? { ...data, error: "This is a preview, so nothing is saved here." } : data };
	} catch { return { ok: false, data: { error: "Could not connect. Check your internet and try again." } as T & { error?: string } }; }
}

export const hasMembers = (store: StoreData) => store.members?.accounts === true;

/** A box for the footer: an email, then a confirmation email. */
export function NewsletterForm({ store }: { store: StoreData }) {
	const uid = useId();
	const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });
	if (store.members?.newsletter !== true) return null;
	async function send(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setState({ status: "sending" });
		const r = await call("/api/newsletter", { email: new FormData(e.currentTarget).get("email") });
		setState(r.ok ? { status: "sent" } : { status: "error", message: r.data.error ?? "Something went wrong. Please try again." });
	}
	return (
		<section className="m-news" aria-label="Newsletter">
			<h2>Our newsletter</h2>
			{state.status === "sent" ? <p role="status">Check your email and press the link to confirm.</p> : (
				<form className="m-form" onSubmit={send}>
					<label htmlFor={uid}>Your email</label>
					<div><input id={uid} name="email" type="email" required maxLength={254} autoComplete="email" /><button type="submit" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Subscribe"}</button></div>
					{state.status === "error" && <p role="alert">{state.message}</p>}
				</form>
			)}
		</section>
	);
}

/** /account: ask for a code by email, enter it, and you are in. */
export function Account({ newsletter }: { newsletter: boolean }) {
	const uid = useId();
	const [member, setMember] = useState<Member | null | undefined>(undefined);
	const [step, setStep] = useState<"email" | "code">("email");
	const [email, setEmail] = useState("");
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string }>();

	useEffect(() => { void call<{ member: Member | null }>("/api/members/me").then((r) => setMember(r.data.member ?? null)); }, []);

	async function run(fn: () => Promise<void>) { setBusy(true); setMessage(undefined); await fn(); setBusy(false); }
	const askCode = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(async () => {
		const r = await call("/api/members/code", { email: f.get("email"), name: f.get("name") });
		if (r.ok) { setEmail(String(f.get("email") ?? "")); setStep("code"); } else setMessage({ kind: "error", text: r.data.error ?? "Something went wrong." });
	}); };
	const enterCode = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(async () => {
		const r = await call<{ member: Member }>("/api/members/verify", { email, code: f.get("code") });
		if (r.ok) setMember(r.data.member); else setMessage({ kind: "error", text: r.data.error ?? "Something went wrong." });
	}); };
	const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); void run(async () => {
		const r = await call<{ member: Member }>("/api/members/me", { name: f.get("name"), ...(newsletter ? { subscribed: f.get("subscribed") === "on" } : {}) });
		if (r.ok) { setMember(r.data.member); setMessage({ kind: "ok", text: "Saved." }); } else setMessage({ kind: "error", text: r.data.error ?? "Something went wrong." });
	}); };
	const leave = () => void run(async () => { await call("/api/members/logout", {}); setMember(null); setStep("email"); });

	return (
		<main className="page">
			<h1>{member ? "Your account" : "Sign in"}</h1>
			{member === undefined ? <p role="status">Loading…</p> : member ? (
				<form className="m-form" onSubmit={save}>
					<p>Signed in as <strong>{member.email}</strong></p>
					<div><label htmlFor={`${uid}n`}>Your name</label><input id={`${uid}n`} name="name" defaultValue={member.name} maxLength={80} autoComplete="name" /></div>
					{newsletter && <label className="m-check"><input type="checkbox" name="subscribed" defaultChecked={member.subscribed} />Send me the newsletter</label>}
					{message && <p role={message.kind === "error" ? "alert" : "status"}>{message.text}</p>}
					<div className="m-actions"><button type="submit" disabled={busy}>Save</button><button type="button" className="m-link" onClick={leave} disabled={busy}>Sign out</button></div>
				</form>
			) : step === "email" ? (
				<form className="m-form" onSubmit={askCode}>
					<p>Enter your email and we will send you a 6-digit code. New here? This makes your account.</p>
					<div><label htmlFor={`${uid}n`}>Your name (optional)</label><input id={`${uid}n`} name="name" maxLength={80} autoComplete="name" /></div>
					<div><label htmlFor={`${uid}e`}>Your email</label><input id={`${uid}e`} name="email" type="email" required maxLength={254} autoComplete="email" /></div>
					{message && <p role="alert">{message.text}</p>}
					<div className="m-actions"><button type="submit" disabled={busy}>{busy ? "Sending…" : "Send me a code"}</button></div>
				</form>
			) : (
				<form className="m-form" onSubmit={enterCode}>
					<p>We sent a code to <strong>{email}</strong>. It works for 10 minutes.</p>
					<div><label htmlFor={`${uid}c`}>6-digit code</label><input id={`${uid}c`} name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code" /></div>
					{message && <p role="alert">{message.text}</p>}
					<div className="m-actions"><button type="submit" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button><button type="button" className="m-link" onClick={() => { setStep("email"); setMessage(undefined); }}>Use another email</button></div>
				</form>
			)}
			<p><Link to="/">Back to the website</Link></p>
		</main>
	);
}

/** Under every page: the newsletter box and a sign-in link, only when the owner turned them on. The theme's own footer is left alone. */
export function MembersStrip({ store }: { store: StoreData }) {
	if (!store.members?.accounts && !store.members?.newsletter) return null;
	return (
		<aside className="m-strip" aria-label="Newsletter and sign in">
			<NewsletterForm store={store} />
			{store.members.accounts && <p><Link to="/account">Sign in</Link></p>}
		</aside>
	);
}
