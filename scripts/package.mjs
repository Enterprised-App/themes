// Collects every theme's build into dist/<id>/ with a manifest.json, for the `build` branch Enterprised deploys stores from.
// manifest: { main: the server entry, server: modules (paths under server/), client: static assets (paths under client/), flags?: compatibility flags the build needs }
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const walk = (dir) => readdirSync(dir).flatMap((name) => { const p = join(dir, name); return statSync(p).isDirectory() ? walk(p) : [p]; });
rmSync("dist", { recursive: true, force: true });
for (const id of readdirSync("themes").filter((d) => statSync(join("themes", d)).isDirectory())) {
	const build = join("themes", id, "build");
	if (!existsSync(join(build, "server", "index.js"))) throw new Error(`${id} is not built: run npm run build`);
	const server = walk(join(build, "server")).map((p) => relative(join(build, "server"), p)).filter((p) => p.endsWith(".js"));
	const client = walk(join(build, "client")).map((p) => relative(join(build, "client"), p)).filter((p) => !p.startsWith("."));
	for (const p of server) cpSync(join(build, "server", p), join("dist", id, "server", p));
	for (const p of client) cpSync(join(build, "client", p), join("dist", id, "client", p));
	// A theme that needs Node APIs (Manual, via Fumadocs) says so in its wrangler.jsonc; the build's own wrangler.json carries it here.
	const flags = JSON.parse(readFileSync(join(build, "server", "wrangler.json"), "utf8")).compatibility_flags ?? [];
	writeFileSync(join("dist", id, "manifest.json"), JSON.stringify({ main: "index.js", server, client, ...(flags.length ? { flags } : {}) }, null, "\t") + "\n");
	console.log(`${id}: ${server.length} modules, ${client.length} assets`);
}
