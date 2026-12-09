// The enquiry form: posts to /api/leads, which the store's worker forwards to the store API. Works on a preview too, where it says so.
import { Icon } from "./icon";
import { useId, useState, type FormEvent } from "react";
import { useLocation } from "react-router";
import { useStore } from "@enterprised/commerce";
import { leadsOf } from "@enterprised/commerce/leads";

export function LeadForm({ service, city, id }: { service?: string; city?: string; id?: string }) {
	const store = useStore();
	const uid = useId();
	const { pathname } = useLocation();
	const { services, cities } = leadsOf(store);
	const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });

	async function send(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		setState({ status: "sending" });
		try {
			const res = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), path: pathname }) });
			const body = (await res.json().catch(() => ({}))) as { error?: string };
			if (!res.ok) return setState({ status: "error", message: res.status === 503 ? "This is a preview, so enquiries are not collected here." : body.error ?? "Something went wrong. Please try again." });
			form.reset();
			setState({ status: "sent" });
		} catch {
			setState({ status: "error", message: "Could not send. Check your connection and try again." });
		}
	}

	if (state.status === "sent") return <div className="lead-form lead-sent" id={id} role="status"><h2>Thank you</h2><p>{store.leads?.thanks ?? "We have your details and will get back to you soon."}</p></div>;
	return (
		<form className="lead-form" id={id} onSubmit={send}>
			<h2>{store.leads?.cta ?? "Get in touch"}</h2><p className="fix-form-intro">Share the symptoms. We’ll call to discuss your device before arranging a repair.</p>
			<label htmlFor={`${uid}n`}>Your name</label>
			<input id={`${uid}n`} name="name" required maxLength={80} autoComplete="name" placeholder="Your full name" />
			<label htmlFor={`${uid}p`}>Phone</label>
			<input id={`${uid}p`} name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel" placeholder="Number we can call you on" />
			<label htmlFor={`${uid}e`}>Email <small>(optional)</small></label>
			<input id={`${uid}e`} name="email" type="email" maxLength={120} autoComplete="email" />
			{store.leads?.askCompany && <><label htmlFor={`${uid}c`}>Company</label><input id={`${uid}c`} name="company" maxLength={120} autoComplete="organization" /></>}
			{services.length > 1 && <><label htmlFor={`${uid}s`}>What do you need?</label>
				<select id={`${uid}s`} name="service" defaultValue={service ?? ""}><option value="">Choose a service</option>{services.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}</select></>}
			{cities.length > 1 && <><label htmlFor={`${uid}l`}>Where?</label>
				<select id={`${uid}l`} name="city" defaultValue={city ?? ""}><option value="">Choose a city</option>{cities.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}</select></>}
			<label htmlFor={`${uid}m`}>Message <small>(optional)</small></label>
			<textarea id={`${uid}m`} name="message" rows={3} placeholder="e.g. Dell Inspiron 15 — turns on, but the screen stays black" maxLength={1000} />
			<div className="lead-trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
			{state.status === "error" && <p className="lead-error" role="alert">{state.message}</p>}
			<p className="fix-form-note"><Icon name="shield"/> Your details are used to respond to this enquiry.</p><button aria-busy={state.status === "sending"} type="submit" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : store.leads?.cta ?? "Send"}<Icon className={state.status === "sending" ? "fix-sending" : ""} name={state.status === "sending" ? "tool" : "arrow"}/></button>
		</form>
	);
}
