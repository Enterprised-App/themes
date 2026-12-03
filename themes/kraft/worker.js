// Kraft theme: warm editorial rows, quantity picker, themed phone dialog. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
import { handlePayments } from "./payments.js";
import { handleShipping } from "./shipping.js";
import store from "./store.json";
import css from "./theme.css";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (minor) => new Intl.NumberFormat("en-IN", { style: "currency", currency: store.currency }).format(minor / 100);

export default {
	async fetch(request, env) {
		const handled = (await handlePayments(request, env, store)) ?? (await handleShipping(request, env));
		if (handled) return handled;
		const { pathname } = new URL(request.url);
		if (pathname === "/theme.css") return new Response(css, { headers: { "content-type": "text/css", "cache-control": "public, max-age=300" } });
		if (pathname === "/") return new Response(page(), { headers: { "content-type": "text/html; charset=utf-8" } });
		return new Response("Not found", { status: 404 });
	},
};

function page() {
	const rows = store.products.map((p) => `
		<article class="row">
			${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : "<div></div>"}
			<div>
				<h2>${esc(p.name)}</h2>
				<p>${esc(p.description)}</p>
				<div class="price">${money(p.price)}</div>
				<div class="buy">
					<div class="qty" role="group" aria-label="Quantity for ${esc(p.name)}">
						<button type="button" data-step="-1" aria-label="Decrease">−</button><output>1</output><button type="button" data-step="1" aria-label="Increase">+</button>
					</div>
					<button class="btn" data-buy="${esc(p.id)}" data-qty="1">Buy</button>
				</div>
			</div>
		</article>`).join("");
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${esc(store.name)}</title><meta name="description" content="${esc(store.tagline)}">
	<link rel="stylesheet" href="/theme.css">
	<script src="/checkout.js" defer></script>
	<script src="/shipping.js" defer></script>
</head>
<body>
	<div class="wrap">
		<header class="top"><a class="logo" href="/">${esc(store.name)}</a><small>Est. ${new Date().getFullYear()}</small></header>
		<section class="intro"><h1>${esc(store.tagline)}</h1></section>
		<main>${rows}</main>
		<section class="ship" aria-label="Delivery">
			<form data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
			<form data-track><label for="ship-awb">Track your order</label><div><input id="ship-awb" name="waybill" placeholder="Tracking number" required><button class="btn">Track</button></div><output aria-live="polite"></output></form>
		</section>
		<footer class="foot">© ${new Date().getFullYear()} ${esc(store.name)}. Secure checkout.</footer>
	</div>
	<dialog id="phone-dialog" aria-labelledby="phone-title">
		<form method="dialog">
			<h3 id="phone-title">Your phone number</h3>
			<p style="color:var(--muted);margin:0">For order and delivery updates.</p>
			<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[0-9]{10}" placeholder="10-digit mobile number" required aria-label="Phone number">
			<div class="actions"><button class="btn btn-plain" value="" formnovalidate>Cancel</button><button class="btn" value="ok">Continue</button></div>
		</form>
	</dialog>
	<script>
		document.addEventListener("click", (e) => {
			const step = e.target.closest("[data-step]");
			if (!step) return;
			const buy = step.closest(".buy");
			const out = buy.querySelector("output");
			const qty = Math.min(99, Math.max(1, Number(out.value || out.textContent) + Number(step.dataset.step)));
			out.textContent = qty;
			buy.querySelector("[data-buy]").dataset.qty = qty;
		});
		const dialog = document.getElementById("phone-dialog");
		addEventListener("DOMContentLoaded", () => {
			Checkout.askPhone = () => new Promise((resolve) => {
				dialog.returnValue = "";
				dialog.showModal();
				dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok" ? dialog.querySelector("input").value : null), { once: true });
			});
		});
		const notice = (msg) => { const n = Object.assign(document.createElement("div"), { className: "notice", role: "status", textContent: msg }); document.body.append(n); setTimeout(() => n.remove(), 4500); };
		document.addEventListener("checkout:result", (e) => e.detail.cancelled || notice(e.detail.paid ? "Thank you. Your order is confirmed." : "Payment was not completed."));
		document.addEventListener("checkout:error", (e) => notice(e.detail.message));
	</script>
</body>
</html>`;
}
