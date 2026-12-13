// Posts to /api/leads, which the store's worker forwards to the store API: the enquiry lands in the owner's Leads list.
import { useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useSite } from "../lib/site";
import { Arrow, pill } from "./ui";

const control = "w-full border-b border-rule bg-transparent pb-3 text-[17px] text-bone placeholder:text-smoke focus:border-bone focus:outline-none";

function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
	return (
		<label className={`block ${wide ? "md:col-span-2" : ""}`}>
			<span className="text-mono mb-3 block">{label}</span>
			{children}
		</label>
	);
}

export function ContactForm() {
	const { p } = useSite();
	const { pathname } = useLocation();
	const { services = [], budgets = [], thanks } = p.contact ?? {};
	const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });

	async function send(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
		setState({ status: "sending" });
		try {
			// The enquiry has no budget field, so it goes at the top of the message.
			const message = [f.budget && `Budget: ${f.budget}`, f.message].filter(Boolean).join("\n\n");
			const res = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: f.name, email: f.email, company: f.company, service: f.service, message, website: f.website, path: pathname }) });
			const body = (await res.json().catch(() => ({}))) as { error?: string };
			if (!res.ok) return setState({ status: "error", message: res.status === 503 ? "This is a preview, so messages are not collected here." : body.error ?? "Something went wrong. Please try again." });
			form.reset();
			setState({ status: "sent" });
		} catch {
			setState({ status: "error", message: "Could not send. Check your connection and try again." });
		}
	}

	if (state.status === "sent") return <div role="status"><p className="text-statement"><em>Thank you.</em></p><p className="text-body mt-4">{thanks ?? "Your note is in. I will reply soon."}</p></div>;
	return (
		<form onSubmit={send} className="grid gap-x-8 gap-y-9 md:grid-cols-2">
			<Field label="Name"><input name="name" required maxLength={80} autoComplete="name" placeholder="Your name" className={control} /></Field>
			<Field label="Email"><input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@studio.com" className={control} /></Field>
			<Field label="Company"><input name="company" maxLength={120} autoComplete="organization" placeholder="Optional" className={control} /></Field>
			{services.length > 0 && <Field label="Service"><select name="service" className={`${control} [&>option]:bg-night`}>{services.map((o) => <option key={o}>{o}</option>)}</select></Field>}
			{budgets.length > 0 && <Field label="Budget" wide><select name="budget" className={`${control} [&>option]:bg-night`}>{budgets.map((o) => <option key={o}>{o}</option>)}</select></Field>}
			<Field label="The story" wide><textarea name="message" required maxLength={1000} rows={4} placeholder="What are you making, who is it for, and when should it be ready?" className={`${control} resize-y`} /></Field>
			<div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
			{state.status === "error" && <p className="text-body md:col-span-2" role="alert">{state.message}</p>}
			<div className="md:col-span-2">
				<button type="submit" disabled={state.status === "sending"} className={`${pill} cursor-pointer`}>
					<span aria-live="polite">{state.status === "sending" ? "Sending…" : "Send the note"}</span>
					<Arrow />
				</button>
			</div>
		</form>
	);
}
