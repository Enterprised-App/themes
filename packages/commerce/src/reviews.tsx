// The reviews section on every product page: reviews already in store.json, plus ones shoppers wrote, and a form anyone
// can use. Written reviews are kept by the store API (GET and POST /api/reviews); the owner can delete them.
import { useEffect, useId, useState, type FormEvent } from "react";
import { Stars } from "./content";
import { averageRating, type Review } from "./types";

export function ProductReviews({ productId, reviews = [] }: { productId: string; reviews?: Review[] }) {
	const id = useId();
	const [written, setWritten] = useState<Review[]>([]);
	const [status, setStatus] = useState<{ error: boolean; text: string } | null>(null);
	const [busy, setBusy] = useState(false);
	useEffect(() => {
		let live = true;
		setWritten([]);
		setStatus(null);
		fetch(`/api/reviews?product=${encodeURIComponent(productId)}`)
			.then((r) => r.json() as Promise<{ reviews?: Review[] }>)
			.then((r) => { if (live) setWritten(r.reviews ?? []); }, () => {});
		return () => { live = false; };
	}, [productId]);
	const all = [...written, ...reviews];
	const avg = averageRating(all);

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = e.currentTarget;
		const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
		setBusy(true);
		setStatus(null);
		try {
			const res = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, product: productId, rating: Number(f.rating) }) });
			const r = (await res.json()) as { review?: Review; error?: string };
			if (!r.review) return setStatus({ error: true, text: r.error ?? "Your review wasn't saved. Please try again." });
			setWritten((list) => [r.review!, ...list]);
			form.reset();
			setStatus({ error: false, text: "Thank you. Your review is posted." });
		} catch {
			setStatus({ error: true, text: "Your review wasn't saved. Please try again." });
		} finally {
			setBusy(false);
		}
	}

	return (
		<section id="reviews" className="reviews review-box" aria-labelledby={id}>
			<h2 id={id}>Reviews</h2>
			{all.length > 0 ? <p><Stars rating={avg} /> <strong>{avg.toFixed(1)}</strong> from {all.length} review{all.length > 1 ? "s" : ""}</p> : <p>No reviews yet. Be the first.</p>}
			<ul>{all.map((r, i) => (
				<li key={i} className="review">
					<Stars rating={r.rating} size="sm" />
					<p>{r.text}</p>
					<p className="review-by">{r.name}{r.date && <> · <time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</time></>}</p>
				</li>
			))}</ul>
			<form className="review-form" onSubmit={submit}>
				<h3>Write a review</h3>
				<label>Your name<input name="name" required maxLength={60} autoComplete="name" /></label>
				<fieldset className="choices"><legend>Rating</legend><div>{[5, 4, 3, 2, 1].map((n) => <label key={n}><input type="radio" name="rating" value={n} defaultChecked={n === 5} /> <span>{n} star{n > 1 ? "s" : ""}</span></label>)}</div></fieldset>
				<label>Your review<textarea name="text" required maxLength={1000} rows={4} /></label>
				<button disabled={busy}>{busy ? "Posting…" : "Post review"}</button>
				{status && <p role={status.error ? "alert" : "status"}>{status.text}</p>}
			</form>
		</section>
	);
}
