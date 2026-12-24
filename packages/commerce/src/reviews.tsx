// The reviews section on every product page: reviews already in store.json, plus approved ones shoppers wrote (with
// photos, the verified buyer badge and the store's reply), questions and answers, and the forms. The store API keeps them
// (GET and POST /api/reviews and /api/questions) and holds everything new until the owner approves it.
import { useEffect, useId, useState, type FormEvent } from "react";
import { Stars } from "./content";
import { averageRating, type Review } from "./types";

type Written = Review & { verified?: boolean; photos?: string[]; reply?: { text: string; date: string } };
type Page = { reviews?: Written[]; rating?: { count: number; average: number }; next?: string | null };
type Question = { name: string; text: string; answer: string | null; date: string };
type Status = { error: boolean; text: string } | null;

const get = <T,>(url: string) => fetch(url).then((r) => r.json() as Promise<T>);
const when = (date: string) => <time dateTime={date}>{new Date(date).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</time>;
/** Not shown to people; bots fill it in. */
const trap = <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />;

/** Sends a form and says how it went. */
function useSend(url: string, json: boolean, thanks: string) {
	const [status, setStatus] = useState<Status>(null);
	const [busy, setBusy] = useState(false);
	async function submit(e: FormEvent<HTMLFormElement>, extra: Record<string, string>) {
		e.preventDefault();
		const form = e.currentTarget, data = new FormData(form);
		for (const [k, v] of Object.entries(extra)) data.set(k, v);
		const photos = data.getAll("photos").filter((f) => typeof f !== "string" && f.size > 0) as File[];
		if (photos.length > 3 || photos.some((f) => f.size > 5 * 1024 * 1024)) return setStatus({ error: true, text: "Add up to 3 photos of 5 MB each." });
		setBusy(true);
		setStatus(null);
		try {
			const res = await fetch(url, json ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) } : { method: "POST", body: data });
			const r = (await res.json().catch(() => ({}))) as { error?: string };
			if (!res.ok || r.error) return setStatus({ error: true, text: r.error ?? "That wasn't saved. Please try again." });
			form.reset();
			setStatus({ error: false, text: thanks });
		} catch {
			setStatus({ error: true, text: "That wasn't saved. Please try again." });
		} finally {
			setBusy(false);
		}
	}
	return { busy, submit, message: status && <p role={status.error ? "alert" : "status"}>{status.text}</p> };
}

export function ProductReviews({ productId, reviews = [] }: { productId: string; reviews?: Review[] }) {
	const id = useId();
	const [written, setWritten] = useState<Written[]>([]);
	const [total, setTotal] = useState<Page["rating"]>();
	const [next, setNext] = useState<string | null>(null);
	const [questions, setQuestions] = useState<Question[]>([]);
	const review = useSend("/api/reviews", false, "Thank you. Your review shows once the store approves it.");
	const question = useSend("/api/questions", true, "Thank you. Your question shows once the store answers it.");
	const query = `product=${encodeURIComponent(productId)}`;
	useEffect(() => {
		let live = true;
		setWritten([]);
		setTotal(undefined);
		setNext(null);
		setQuestions([]);
		get<Page>(`/api/reviews?${query}`).then((r) => { if (live) { setWritten(r.reviews ?? []); setTotal(r.rating); setNext(r.next ?? null); } }, () => {});
		get<{ questions?: Question[] }>(`/api/questions?${query}`).then((r) => { if (live) setQuestions(r.questions ?? []); }, () => {});
		return () => { live = false; };
	}, [query]);
	const more = () => get<Page>(`/api/reviews?${query}&cursor=${next}`).then((r) => { setWritten((l) => [...l, ...(r.reviews ?? [])]); setNext(r.next ?? null); }, () => {});

	const all: Written[] = [...written, ...reviews];
	// The average covers every written review, not only the ones loaded.
	const counted = total ?? { count: written.length, average: averageRating(written) };
	const count = counted.count + reviews.length;
	const avg = count ? (counted.average * counted.count + averageRating(reviews) * reviews.length) / count : 0;

	return (
		<section id="reviews" className="reviews review-box" aria-labelledby={id}>
			<h2 id={id}>Reviews</h2>
			{count > 0 ? <p><Stars rating={avg} /> <strong>{avg.toFixed(1)}</strong> from {count} review{count > 1 ? "s" : ""}</p> : <p>No reviews yet. Be the first.</p>}
			<ul>{all.map((r, i) => (
				<li key={i} className="review">
					<Stars rating={r.rating} size="sm" />
					<p>{r.text}</p>
					{!!r.photos?.length && <p className="review-photos">{r.photos.map((src, n) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Photo ${n + 1} from ${r.name}`} loading="lazy" width={88} height={88} /></a>)}</p>}
					<p className="review-by">{r.name}{r.verified && <> · <span className="review-verified">Verified buyer</span></>}{r.date && <> · {when(r.date)}</>}</p>
					{r.reply && <p className="review-reply"><strong>The store replied:</strong> {r.reply.text}</p>}
				</li>
			))}</ul>
			{next && <button type="button" className="review-more" onClick={more}>More reviews</button>}
			<form className="review-form" onSubmit={(e) => review.submit(e, { product: productId })}>
				<h3>Write a review</h3>
				<label>Your name<input name="name" required maxLength={60} autoComplete="name" /></label>
				<label>Email, to show you bought it (optional, never shown)<input name="email" type="email" maxLength={200} autoComplete="email" /></label>
				<fieldset className="choices"><legend>Rating</legend><div>{[5, 4, 3, 2, 1].map((n) => <label key={n}><input type="radio" name="rating" value={n} defaultChecked={n === 5} /> <span>{n} star{n > 1 ? "s" : ""}</span></label>)}</div></fieldset>
				<label>Your review<textarea name="text" required maxLength={1000} rows={4} /></label>
				<label>Photos (up to 3)<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
				{trap}
				<button disabled={review.busy}>{review.busy ? "Sending…" : "Send review"}</button>
				{review.message}
			</form>
			<h3>Questions</h3>
			{questions.length > 0 && <ul>{questions.map((q, i) => (
				<li key={i} className="question">
					<p><strong>{q.text}</strong></p>
					{q.answer && <p className="review-reply">{q.answer}</p>}
					<p className="review-by">{q.name} · {when(q.date)}</p>
				</li>
			))}</ul>}
			<form className="review-form question-form" onSubmit={(e) => question.submit(e, { product: productId })}>
				<label>Your name<input name="name" required maxLength={60} autoComplete="name" /></label>
				<label>Your question<textarea name="text" required maxLength={1000} rows={2} /></label>
				{trap}
				<button disabled={question.busy}>{question.busy ? "Sending…" : "Ask"}</button>
				{question.message}
			</form>
		</section>
	);
}
