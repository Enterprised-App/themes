// Delivery check and order tracking forms (browser side of shipping.js) (Delhivery, via /api/delivery and /api/track). Themes style the markup:
// form > label + div > (input + button) + output.
import { useState, type FormEvent } from "react";

const ask = (path: string): Promise<Record<string, any>> => fetch(path).then((r) => r.json() as Promise<Record<string, any>>).catch(() => ({ error: "Something went wrong. Please try again." }));

export function DeliveryCheck({ className, buttonClassName = "btn", id = "ship-pin", label = "Check delivery" }: { className?: string; buttonClassName?: string; id?: string; label?: string }) {
	const [say, setSay] = useState("");
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setSay("Checking…");
		const r = await ask(`/api/delivery?pin=${encodeURIComponent(String(new FormData(e.currentTarget).get("pin")).trim())}`);
		setSay(r.error || (r.serviceable ? `We deliver to ${r.city || "this pincode"}${r.cod ? ". Cash on delivery available." : "."}` : "Sorry, we don't deliver to this pincode yet."));
	}
	return (
		<form className={className} onSubmit={submit}>
			<label htmlFor={id}>{label}</label>
			<div><input id={id} name="pin" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="Pincode" required /><button className={buttonClassName}>Check</button></div>
			<output aria-live="polite">{say}</output>
		</form>
	);
}

export function TrackOrder({ className, buttonClassName = "btn", id = "ship-awb", label = "Track your order", labelClassName, autoFocus }: { className?: string; buttonClassName?: string; id?: string; label?: string; labelClassName?: string; autoFocus?: boolean }) {
	const [say, setSay] = useState("");
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setSay("Tracking…");
		const r = await ask(`/api/track?waybill=${encodeURIComponent(String(new FormData(e.currentTarget).get("waybill")).trim())}`);
		setSay(r.error || [r.status, r.location].filter(Boolean).join(" · ") + (r.updatedAt ? ` (${new Date(r.updatedAt).toLocaleString()})` : ""));
	}
	return (
		<form className={className} onSubmit={submit}>
			<label htmlFor={id} className={labelClassName}>{label}</label>
			<div><input id={id} name="waybill" placeholder="Tracking number" required autoFocus={autoFocus} /><button className={buttonClassName}>Track</button></div>
			<output aria-live="polite">{say}</output>
		</form>
	);
}
