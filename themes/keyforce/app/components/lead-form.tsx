// The enquiry form: posts to /api/leads, which the store's worker forwards to the store API (the owner's Leads list).
import { ChevronDown } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useLocation } from "react-router";
import { useSite } from "../lib/site";
import { buttonClass } from "./ui";

const field = "w-full min-w-0 rounded-xl border border-line bg-white px-3.5 text-sm outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-mint";

function Select({ name, label, options, value }: { name: string; label: string; options: string[]; value?: string }) {
	return (
		<div className="relative">
			<select name={name} aria-label={label} defaultValue={value ?? ""} className={`${field} h-12 appearance-none pr-10`}>
				<option value="">{label}</option>
				{options.map((o) => <option key={o}>{o}</option>)}
			</select>
			<ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-3.5 size-4" />
		</div>
	);
}

export function LeadForm({ service, city, id, children }: { service?: string; city?: string; id?: string; children?: ReactNode }) {
	const { store, services, cities } = useSite();
	const { pathname } = useLocation();
	const uid = useId();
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

	const shell = "lead-form rounded-[20px] bg-white p-5 text-ink shadow-[0_24px_60px_-20px_#0c1f1866] md:p-8";
	if (state.status === "sent") {
		return <div id={id} role="status" className={`${shell} lead-sent`}><h2 className="text-h3">Thank you</h2><p className="mt-3 text-[15px] leading-normal text-muted">{store.leads?.thanks ?? "We have your details and will get back to you soon."}</p></div>;
	}
	return (
		<form id={id} onSubmit={send} className={shell}>
			<h2 className="text-h3">{store.leads?.cta ?? "Let’s chat"}</h2>
			<div className="mt-5 space-y-3.5">
				<input name="name" required maxLength={80} autoComplete="name" aria-label="Your name" placeholder="Your name" className={`${field} h-12`} />
				<input name="email" type="email" required maxLength={120} autoComplete="email" aria-label="Work email" placeholder="Work email" className={`${field} h-12`} />
				<input name="phone" type="tel" maxLength={20} autoComplete="tel" inputMode="tel" aria-label="Phone (optional)" placeholder="Phone (optional)" className={`${field} h-12`} />
				{store.leads?.askCompany && <input name="company" maxLength={120} autoComplete="organization" aria-label="Company" placeholder="Company" className={`${field} h-12`} />}
				{services.length > 1 && <Select name="service" label="What do you need help with?" options={services.map((s) => s.name)} value={service} />}
				{cities.length > 1 && <Select name="city" label="Where are you based?" options={cities.map((c) => c.name)} value={city} />}
				<textarea id={`${uid}m`} name="message" aria-label="How can we help? (optional)" placeholder="How can we help? (optional)" rows={4} maxLength={1000} className={`${field} block resize-y py-3`} />
				<div className="hidden" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
				<button type="submit" disabled={state.status === "sending"} className={`${buttonClass()} w-full cursor-pointer disabled:opacity-60`}>{state.status === "sending" ? "Sending…" : "Submit"}</button>
			</div>
			{state.status === "error" && <p role="alert" className="mt-3 rounded-xl bg-coral/15 px-3.5 py-3 text-sm font-medium">{state.message}</p>}
			{children}
		</form>
	);
}
