import { MessageCircle } from "lucide-react";
import { useSite } from "../lib/site";

/** A floating chat button, only when the store has a WhatsApp number. */
export function WhatsApp() {
	const { store } = useSite();
	const digits = (store.contact?.whatsapp ?? "").replace(/\D/g, "");
	if (!digits) return null;
	return (
		<a className="lead-wa" href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${store.name}, I have an enquiry.`)}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
			<MessageCircle aria-hidden className="size-5" />
		</a>
	);
}
