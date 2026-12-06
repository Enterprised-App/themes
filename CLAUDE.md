# Enterprised themes

One of three enterprised.app projects that ship as one product: this repo, the app (`~/Documents/GitHub/enterprised-app`, Enterprised-App/app) and the website (`~/Documents/website`, Enterprised-App/website).

- Run `npm test && npm run typecheck && npm run test:themes` before finishing.
- A new theme requirement goes in `packages/testkit/src/checks.js` and in "What every theme has" in README.md.
- When a theme needs something new from the app (a store API path, binding, or store.json field), add it in the app in the same task, and update `packages/testkit/src/contract.js` and the mock in `platform.worker.js`.
- Adding or renaming a theme means updating `themes.json` and the website's theme pages.
- A push to `main` publishes builds that real stores use on their next publish. Don't push a theme that needs an app change before the app is deployed.
