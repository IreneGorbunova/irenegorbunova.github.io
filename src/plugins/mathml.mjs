/**
 * KaTeX puts «max» and the invisible «apply function» sign next to each other as two children of an index
 * (\upsilon_{\max}), so <msub> gets three children and <msubsup> four: invalid MathML, reported by Firefox.
 * One <mrow> around the pair keeps the markup valid; the visible formula does not change.
 */
export const validMathml = (/** @type {string} */ html) => html.replace(/<mi>([^<]+)<\/mi><mo>\u2061<\/mo>/g, '<mrow><mi>$1</mi><mo>\u2061</mo></mrow>');
