// Posts to /api/leads, which the store's worker forwards to the store API: the enquiry lands in the owner's Leads list.
import { useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useSite } from "../lib/site";
import { Roll } from "./animate";
import { buttonClass } from "./ui";

const control = "w-full bg-[#e9e9e9] px-4 text-[16px] font-medium tracking-[-0.03em] placeholder:text-faint focus:bg-[#e2e2e2] focus:outline-none";

function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
	return (
		<label className={`block ${wide ? "md:col-span-2" : ""}`}>
			<span className="mb-2 block text-[12px] font-semibold tracking-[-0.02em] text-muted uppercase">{label}</span>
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

	if (state.status === "sent") return <div className="bg-mist p-6 md:p-10" role="status"><h2 className="text-heading">Thank you.</h2><p className="text-lead mt-3">{thanks ?? "Your message is in. We will reply soon."}</p></div>;
	return (
		<form onSubmit={send} className="grid gap-5 md:grid-cols-2">
			<Field label="Your name"><input name="name" required maxLength={80} autoComplete="name" placeholder="Jane Cooper" className={`${control} h-[52px]`} /></Field>
			<Field label="Email"><input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="name@email.com" className={`${control} h-[52px]`} /></Field>
			<Field label="Company" wide><input name="company" maxLength={120} autoComplete="organization" placeholder="Optional" className={`${control} h-[52px]`} /></Field>
			{services.length > 0 && <Field label="Service"><select name="service" className={`${control} h-[52px]`}>{services.map((o) => <option key={o}>{o}</option>)}</select></Field>}
			{budgets.length > 0 && <Field label="Budget"><select name="budget" className={`${control} h-[52px]`}>{budgets.map((o) => <option key={o}>{o}</option>)}</select></Field>}
			<Field label="About the project" wide>
				<textarea name="message" required maxLength={1000} placeholder="What are you making, who is it for, and when does it need to be ready?" className={`${control} block h-40 resize-y py-3.5`} />
			</Field>
			<div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
			{state.status === "error" && <p className="text-body md:col-span-2" role="alert">{state.message}</p>}
			<button type="submit" disabled={state.status === "sending"} className={`${buttonClass("dark")} h-[52px]! w-full cursor-pointer md:col-span-2`}>
				<span aria-live="polite"><Roll text={state.status === "sending" ? "Sending…" : "Send message"} /></span>
			</button>
		</form>
	);
}
