// Keeps punctuation that directly follows inline math on the same line as the formula, and what a no-break space ties to it: the unit in
// «$t = 3$&nbsp;с», the dash in «$g$&nbsp;— ускорение». KaTeX draws a formula as a row of inline blocks («katex-base», one per piece
// between which the formula may wrap), and a browser may wrap after the last block even before a comma or a no-break space, so «равен
// $\Phi$, а» could show the comma alone at the start of the next line.
// The formula and its tail go into <span class="ig-nb">, and the formula's last block into <span class="ig-nb-end">; textbook.css makes
// them white-space: nowrap (each browser engine reads the white-space of a different ancestor there). A long formula still wraps between
// its other blocks as before.

/** What must stay with the formula before it at the start of `text`: punctuation, and a word after a no-break space ('' when there is none). */
export const tailOf = (/** @type {string} */ text) => /^(?:[,.;:!?)\]»…]+(?:\u00a0\S+)?|\u00a0\S+)/.exec(text)?.[0] ?? '';

const BASE = '<span class="katex-base">';
const END = '</span></span>'; // closes .katex-html and .katex
const balanced = (/** @type {string} */ s) => (s.match(/<span\b/g) ?? []).length === (s.match(/<\/span>/g) ?? []).length;

/** The rendered inline formula and its tail (plain text) as one unbreakable unit. */
export const keepWithTail = (/** @type {string} */ mathHtml, /** @type {string} */ tail) => {
	if (!tail) return mathHtml;
	let html = mathHtml;
	const i = html.lastIndexOf(BASE);
	const last = i < 0 ? '' : html.slice(i, html.length - END.length);
	if (html.endsWith(END) && last && balanced(last))
		html = `${html.slice(0, i)}<span class="ig-nb-end">${last}</span>${END}`;
	return `<span class="ig-nb">${html}${tail.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`;
};
