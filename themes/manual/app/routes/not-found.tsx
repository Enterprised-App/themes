import { Link } from "react-router";

export const meta = () => [{ title: "Page not found" }];
export const loader = () => { throw new Response("Not found", { status: 404 }); };
export default function NotFound() { return <main className="mx-auto max-w-xl p-8 text-center"><h1 className="text-3xl font-semibold">Page not found</h1><Link to="/" className="mt-4 inline-block underline">Back to the docs</Link></main>; }
