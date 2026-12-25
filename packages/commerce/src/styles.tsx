// Layout for the shared cart page and reviews form. Colours and fonts come from the theme; :where() lets any theme rule win.
export const SHARED_CSS = `
:where(.c-grid){list-style:none;margin:24px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
:where(.c-card){border:1px solid color-mix(in srgb,currentColor 15%,transparent);border-radius:12px;padding:16px;overflow:hidden}
:where(.c-card img){display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;margin-bottom:12px}
:where(.c-form){max-width:520px;margin:24px 0;display:grid;gap:12px;position:relative}:where(.c-form label){display:block;margin-bottom:4px}:where(.c-form input:not([type=checkbox]),.c-form textarea,.c-form select){width:100%;padding:8px 10px;font:inherit;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:8px;background:transparent;color:inherit}
:where(.m-form){max-width:420px;margin:16px 0;display:grid;gap:12px}:where(.m-form label){display:block;margin-bottom:4px}:where(.m-form input:not([type=checkbox]),.m-news input){width:100%;padding:8px 10px;font:inherit;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:8px;background:transparent;color:inherit}:where(.m-form div:has(>button)){display:flex;gap:8px}:where(.m-actions){display:flex;gap:12px;align-items:center}:where(.m-link){background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}:where(.m-strip){text-align:center;padding:16px 0 32px}:where(.m-strip p){margin:8px 0}:where(.m-news){max-width:420px;margin:24px auto;padding:0 16px}:where(.m-check){display:flex!important;gap:8px;align-items:center}
:where(.c-card h3){margin:0 0 8px;font-size:1.05em}:where(.c-card p){margin:6px 0}:where(.c-long){white-space:pre-line}:where(.c-label,.c-flag){opacity:.7}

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
:where(.cart-saving){display:flex;justify-content:space-between;gap:16px}
:where(.cart-total){display:flex;justify-content:space-between;font-size:1.2em;font-weight:600;margin:20px 0}
:where(.review-box li){padding:14px 0;border-bottom:1px solid color-mix(in srgb,currentColor 15%,transparent)}
:where(.review-box li p){margin:4px 0}
:where(.review-photos){display:flex;flex-wrap:wrap;gap:8px}
:where(.review-photos img){object-fit:cover;border-radius:6px;display:block}
:where(.review-verified){white-space:nowrap;font-weight:600}
:where(.review-reply){padding-left:12px;border-left:2px solid color-mix(in srgb,currentColor 35%,transparent)}
:where(.review-more){font:inherit;cursor:pointer;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:8px 16px;margin-top:12px}
:where(.review-form){display:grid;gap:10px;margin-top:20px}
:where(.review-form > label){display:grid;gap:4px}
:where(.review-form input:not([type=radio]),.review-form textarea){font:inherit;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:6px;padding:10px}
:where(.review-form button,.cart-checkout){font:inherit;cursor:pointer;justify-self:start;display:inline-block;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:10px 18px;text-decoration:none}

:where(.promo){display:flex;align-items:center;justify-content:center;gap:12px;padding:8px 40px 8px 16px;position:relative;background:#18181b;color:#fff;font:14px/1.4 system-ui,sans-serif;text-align:center}
:where(.promo p){margin:0}:where(.promo a){color:inherit;font-weight:600;margin-left:8px}
:where(.promo-close){position:absolute;right:8px;top:50%;transform:translateY(-50%);font:inherit;font-size:20px;line-height:1;cursor:pointer;color:inherit;background:transparent;border:0;padding:4px 8px}
:where(.promo-popup,.promo-slidein){display:block;position:fixed;z-index:50;width:min(92vw,380px);padding:24px;border-radius:12px;background:#fff;color:#111;text-align:left;box-shadow:0 8px 32px rgba(0,0,0,.25)}
:where(.promo-popup){left:50%;top:50%;transform:translate(-50%,-50%)}:where(.promo-slidein){right:16px;bottom:16px}
:where(.promo-popup .promo-close,.promo-slidein .promo-close){top:12px;transform:none}:where(.promo-popup h2,.promo-slidein h2){margin:0 0 8px;font-size:1.2em}
:where(.promo-capture){display:grid;gap:8px}:where(.promo-capture input){width:100%;padding:8px 10px;font:inherit;border:1px solid #bbb;border-radius:8px;box-sizing:border-box}:where(.promo-capture button){font:inherit;cursor:pointer;padding:10px 16px;border:0;border-radius:8px;background:#111;color:#fff}
:where(.promo-time){font-variant-numeric:tabular-nums;margin-left:8px}
:where(.co-offer,.co-points){display:flex;gap:10px;align-items:flex-start;margin:12px 0;padding:10px 12px;border:1px dashed color-mix(in srgb,currentColor 35%,transparent);border-radius:8px;cursor:pointer}
:where(.co-offer input,.co-points input){width:auto;margin-top:4px}
:where(.pk){margin:14px 0}:where(.pk-text){display:grid;gap:4px}:where(.pk-text textarea,.pk-group input){font:inherit;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:6px;padding:8px}
:where(.pk-group ul){list-style:none;margin:8px 0;padding:0}:where(.pk-group li){display:flex;gap:12px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid color-mix(in srgb,currentColor 15%,transparent)}:where(.pk-group li a){flex:1;color:inherit}:where(.pk-group input){width:5em}
:where(.m-other){display:grid;gap:10px;max-width:420px;margin:16px 0}:where(.m-growth){max-width:520px;margin:24px 0}
`;

// The store owner's custom.css, after the theme's own stylesheet so it wins. "</" is escaped so it can't close the tag.
export function StoreStyles({ css }: { css: string }) {
	return css ? <style data-store-css dangerouslySetInnerHTML={{ __html: css.replace(/<\//g, "<\\/") }} /> : null;
}
