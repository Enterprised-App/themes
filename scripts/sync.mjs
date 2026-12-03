// Copies lib/payments.js into every theme. Run after editing lib/payments.js; CI fails if a copy is stale.
import { copyFileSync, readdirSync } from "node:fs";
for (const theme of readdirSync("themes")) copyFileSync("lib/payments.js", `themes/${theme}/payments.js`);
