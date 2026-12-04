// The store owner's custom.css, after the theme's own stylesheet so it wins. "</" is escaped so it can't close the tag.
export function StoreStyles({ css }: { css: string }) {
	return css ? <style data-store-css dangerouslySetInnerHTML={{ __html: css.replace(/<\//g, "<\\/") }} /> : null;
}
