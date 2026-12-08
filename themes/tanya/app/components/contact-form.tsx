// Posts to /api/leads, which the store's worker forwards to the store API: the enquiry lands in the owner's Leads list.
import { useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useSite } from "../lib/site";
import { Arrow, pillDark } from "./ui";

const control = "w-full rounded-[10px] border border-line bg-white px-[17px] text-[15px] placeholder:text-muted focus:border-ink focus:outline-none";

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
	return (
		<label className={`block ${className}`}>
			<span className="text-label mb-2 block">{label}</span>
			{children}
		</label>
	);
}

function Select({ name, options }: { name: string; options: string[] }) {
	return (
		<span className="relative block">
			<select name={name} className={`${control} h-[53px] appearance-none`}>
				{options.map((o) => <option key={o}>{o}</option>)}
			</select>
			<svg viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-[17px] size-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
		</span>
	);
}

/** The home page asks for company and service too; the contact page does not. */
export function ContactForm({ extended = false }: { extended?: boolean }) {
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

	if (state.status === "sent") return <div className="rounded-xl bg-panel px-5 py-6 md:p-10" role="status"><h3 className="text-title">Thank you</h3><p className="text-prose mt-3">{thanks ?? "Your message is in. I will reply soon."}</p></div>;
	return (
		<form onSubmit={send} className="grid gap-4 rounded-xl bg-panel px-5 py-6 md:grid-cols-2 md:gap-y-5 md:p-10">
			<Field label="Your name"><input name="name" required maxLength={80} autoComplete="name" placeholder="Jane Cooper" className={`${control} h-[53px]`} /></Field>
			<Field label="Email"><input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="jane@company.com" className={`${control} h-[53px]`} /></Field>
			{extended && <Field label="Company" className="md:col-span-2"><input name="company" maxLength={120} autoComplete="organization" placeholder="Optional" className={`${control} h-[53px]`} /></Field>}
			{extended && services.length > 0 && <Field label="What do you need?" className="md:col-span-2"><Select name="service" options={services} /></Field>}
			{budgets.length > 0 && <Field label="Budget" className="md:col-span-2"><Select name="budget" options={budgets} /></Field>}
			<Field label="Tell me about the project" className="md:col-span-2">
				<textarea name="message" required maxLength={1000} placeholder="What are you making, who is it for, and when does it need to be ready?" className={`${control} block h-40 resize-y py-[15px]`} />
			</Field>
			<div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
			{state.status === "error" && <p className="text-small md:col-span-2" role="alert">{state.message}</p>}
			<button type="submit" disabled={state.status === "sending"} className={`${pillDark} h-[54px]! cursor-pointer md:col-span-2 md:mt-0 md:max-w-80`}>
				<span aria-live="polite">{state.status === "sending" ? "Sending…" : "Send message"}</span>
				<Arrow />
			</button>
		</form>
	);
}
