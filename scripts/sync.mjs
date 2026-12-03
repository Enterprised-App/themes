// Copies the shared lib/*.js modules (not tests) into every theme. Run after editing lib/; CI fails if a copy is stale.
import { copyFileSync, readdirSync } from "node:fs";
const shared = readdirSync("lib").filter((f) => f.endsWith(".js") && !f.endsWith(".test.js"));
for (const theme of readdirSync("themes", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) for (const f of shared) copyFileSync(`lib/${f}`, `themes/${theme}/${f}`);
