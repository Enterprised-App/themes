// Two questions from the store's own products: which shelf, then which flavour.
import { useState } from "react";
import { listed, useStore } from "@enterprised/commerce";
import { Card, notesOf } from "./card";

export function Quiz() {
	const products = listed(useStore().products).filter((p) => notesOf(p).length && p.badge?.toLowerCase() !== "coming soon");
	const [shelf, setShelf] = useState("");
	const [note, setNote] = useState("");
	const [started, setStarted] = useState(false);
	if (products.length < 2) return null;
	const shelves = [...new Set(products.map((p) => p.category ?? "Products"))];
	const onShelf = products.filter((p) => (p.category ?? "Products") === shelf);
	const flavours = [...new Set(onShelf.flatMap(notesOf))].slice(0, 6);
	const reset = () => { setShelf(""); setNote(""); setStarted(false); };
	const ask = (question: string, answers: string[], pick: (a: string) => void) => (
		<><h2>{question}</h2><div className="quiz-answers">{answers.map((a) => <button key={a} type="button" onClick={() => pick(a)}>{a}</button>)}</div></>
	);
	return (
		<section className="quiz" aria-live="polite">
			{!started ? (
				<><h2>Not sure where to start?</h2><p>Answer two questions and we will pick one for you.</p><button type="button" className="btn" onClick={() => setStarted(true)}>Find yours</button></>
			) : !shelf ? ask("What are you after?", shelves, setShelf)
				: !note ? ask("Which flavour sounds good?", flavours, setNote)
				: <><h2>Try this</h2><div className="quiz-result">{onShelf.filter((p) => notesOf(p).includes(note)).slice(0, 2).map((p) => <Card key={p.id} product={p} />)}</div></>}
			{started && <button type="button" className="quiz-reset" onClick={reset}>Start again</button>}
		</section>
	);
}
