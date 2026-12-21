// Keeps punctuation that directly follows inline math on the same line as the formula. KaTeX draws a formula as a row
// of inline blocks («katex-base», one per piece between which the formula may wrap), and Chromium may wrap after the
// last block even before a comma, so «равен $\Phi$, а» could show the comma alone at the start of the next line.
// The formula and its punctuation go into <span class="ig-nb">, and the formula's last block into
// <span class="ig-nb-end">; textbook.css makes them white-space: nowrap (each browser engine reads the white-space of a
// different ancestor there). A long formula still wraps between its other blocks as before.

/** Punctuation at the start of `text` that must stay with the formula before it ('' when there is none). */
export const leadingPunct = (/** @type {string} */ text) => /^[,.;:!?)\]»…]+/.exec(text)?.[0] ?? '';

const BASE = '<span class="katex-base">';
const END = '</span></span>'; // closes .katex-html and .katex
const balanced = (/** @type {string} */ s) => (s.match(/<span\b/g) ?? []).length === (s.match(/<\/span>/g) ?? []).length;

/** The rendered inline formula and its punctuation as one unbreakable unit. */
export const keepWithPunct = (/** @type {string} */ mathHtml, /** @type {string} */ punct) => {
	if (!punct) return mathHtml;
	let html = mathHtml;
	const i = html.lastIndexOf(BASE);
	const last = i < 0 ? '' : html.slice(i, html.length - END.length);
	if (html.endsWith(END) && last && balanced(last))
		html = `${html.slice(0, i)}<span class="ig-nb-end">${last}</span>${END}`;
	return `<span class="ig-nb">${html}${punct}</span>`;
};
