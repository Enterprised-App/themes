// Layout for the shared cart page and reviews form. Colours and fonts come from the theme; :where() lets any theme rule win.
export const SHARED_CSS = `
:where(.cart-page,.review-box){max-width:720px;margin:40px auto;padding:0 20px}
:where(.cart-page ul,.review-box ul){list-style:none;margin:0;padding:0}
:where(.cart-page li){display:flex;gap:16px;align-items:center;justify-content:space-between;padding:16px 0;border-bottom:1px solid color-mix(in srgb,currentColor 15%,transparent)}
:where(.cart-page li img){width:64px;height:64px;object-fit:cover}
:where(.cart-page li > a){flex:1;color:inherit}
:where(.choices){border:0;padding:0;margin:14px 0}
:where(.choices > div){display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
:where(.choices label){display:inline-flex;align-items:center;gap:6px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:999px;padding:6px 12px;cursor:pointer}
:where(.preview-bar){display:flex;flex-wrap:wrap;justify-content:center;gap:8px 20px;padding:10px 16px;background:#18181b;color:#fff;font:14px/1.4 system-ui,sans-serif}
:where(.preview-bar a){color:#fff}
:where(.page-links){display:flex;flex-wrap:wrap;gap:16px;padding:8px 0}
:where(.page-links a){color:inherit}
:where(.page-narrow){max-width:720px;margin:40px auto;padding:0 20px;line-height:1.7}
:where(.cart-total){display:flex;justify-content:space-between;font-size:1.2em;font-weight:600;margin:20px 0}
:where(.review-box li){padding:14px 0;border-bottom:1px solid color-mix(in srgb,currentColor 15%,transparent)}
:where(.review-box li p){margin:4px 0}
:where(.review-form){display:grid;gap:10px;margin-top:20px}
:where(.review-form > label){display:grid;gap:4px}
:where(.review-form input:not([type=radio]),.review-form textarea){font:inherit;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:6px;padding:10px}
:where(.review-form button,.cart-checkout){font:inherit;cursor:pointer;justify-self:start;display:inline-block;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:10px 18px;text-decoration:none}
`;

// The store owner's custom.css, after the theme's own stylesheet so it wins. "</" is escaped so it can't close the tag.
export function StoreStyles({ css }: { css: string }) {
	return css ? <style data-store-css dangerouslySetInnerHTML={{ __html: css.replace(/<\//g, "<\\/") }} /> : null;
}
