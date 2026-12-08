// Runs a compiled theme (dist/<id>/, made by scripts/package.mjs) the way Enterprised runs a store: the same modules and
// assets, the same compatibility date and the same bindings, with the mock store API as PLATFORM. No app, no network.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createTestHarness } from "wrangler";
import { COMPATIBILITY_DATE, MANIFEST, PLATFORM_SERVICE } from "./contract.js";

const PLATFORM_WORKER = join(dirname(fileURLToPath(import.meta.url)), "platform.worker.js");

export const readManifest = (distDir) => JSON.parse(readFileSync(join(distDir, "manifest.json"), "utf8"));

/**
 * Starts a theme. Options:
 * - store: the STORE binding. Leave it out (null) to run the theme's own preview, as at <id>.enterprised.app.
 * - customCss: the CUSTOM_CSS binding.
 * - slug: STORE_SLUG.
 * - platform: false leaves out PLATFORM and STORE_SLUG, as on a preview.
 * - vars: anything else, e.g. DELHIVERY_TOKEN.
 * Returns { fetch(path, init), setStore(store, customCss), logs(), clearLogs(), url, close() }.
 */
export async function startTheme(distDir, { store = null, customCss = "", slug = "test-store", platform = true, vars = {} } = {}) {
	const dir = resolve(distDir);
	const manifest = readManifest(dir);
	const server = join(dir, MANIFEST.serverDir);
	const themeVars = (s, css) => ({ ...vars, ...(s ? { STORE: JSON.parse(JSON.stringify(s)), CUSTOM_CSS: css } : {}), ...(platform ? { STORE_SLUG: slug } : {}) });
	const themeConfig = (s, css) => ({
		name: "store", main: join(server, manifest.main), compatibility_date: COMPATIBILITY_DATE, ...(manifest.flags ? { compatibility_flags: manifest.flags } : {}),
		no_bundle: true, find_additional_modules: true, base_dir: server, rules: [{ type: "ESModule", globs: ["**/*.js"] }],
		assets: { directory: join(dir, MANIFEST.clientDir) },
		vars: themeVars(s, css),
		...(platform ? { services: [{ binding: "PLATFORM", service: PLATFORM_SERVICE }] } : {}),
	});
	const platformConfig = (s) => ({ name: PLATFORM_SERVICE, main: PLATFORM_WORKER, compatibility_date: COMPATIBILITY_DATE, vars: s ? { STORE: JSON.parse(JSON.stringify(s)) } : {} });
	const workers = (s, css) => [{ config: themeConfig(s, css) }, ...(platform ? [{ config: platformConfig(s) }] : [])];

	const harness = createTestHarness({ workers: workers(store, customCss) });
	// Requests go through the server's URL, not getWorker().fetch, which skips static asset serving.
	const { url } = await harness.listen();
	return {
		manifest,
		url: String(url),
		fetch: (path, init) => fetch(new URL(path, url), init),
		async setStore(s, css = "") { await harness.update({ workers: workers(s, css) }); harness.clearLogs(); },
		clearLogs: () => harness.clearLogs(),
		logs: () => harness.getLogs(),
		close: () => harness.close(),
	};
}
