/** Powers of ten as text: with <sup> for the page, with raised <tspan>s for a drawing. A real minus sign in the exponent. */
const minus = (n: number) => String(n).replace('-', '−');
/** «10⁸» or «3,84 · 10⁸ м» on one line, for HTML. */
export const ten = (n: number, before = '', unit = ''): string => `<span class="nw">${before && `${before}&nbsp;·&nbsp;`}10<sup>${minus(n)}</sup>${unit && `&nbsp;${unit}`}</span>`;
/** The same inside <text>, for a font of `size` pixels; `before` and `after` stand on the line, `after` may hold more tspans. */
export const svgTen = (n: number, size: number, before = '', after = ''): string => {
	const up = (0.42 * size).toFixed(1);
	return `${before}10<tspan dy="-${up}" font-size="${(0.75 * size).toFixed(1)}">${minus(n)}</tspan>${after && `<tspan dy="${up}">${after}</tspan>`}`;
};
