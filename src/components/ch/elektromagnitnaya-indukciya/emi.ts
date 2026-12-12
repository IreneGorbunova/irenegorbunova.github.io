/**
 * Client helpers of the models of «Электромагнитная индукция» (grade 11).
 * Vector labels: a letter in `tspan.t-vec` gets a short arrow over it, drawn as a path in the letter's own color and
 * measured from the rendered glyph (the geometry of vecMarks in impuls-reaktivnoe-dvizhenie/ird.ts); never the combining
 * character U+20D7, which renders broken.
 */
import { el } from '../g7/kit';

export const f1 = (v: number) => v.toFixed(1);

const marks = new WeakMap<SVGTextElement, SVGPathElement>();
const CAPS = /[A-ZА-ЯЁΦ]/;

/** Draws (or redraws) the arrows over every `tspan.t-vec` inside `root`. */
export const vecArrows = (root: Element) => {
	for (const t of root.querySelectorAll<SVGTextElement>('text')) {
		const spans = t.querySelectorAll<SVGTSpanElement>('tspan.t-vec');
		let path = marks.get(t);
		if (!spans.length) {
			if (path) path.setAttribute('d', '');
			continue;
		}
		if (!path || !path.isConnected) {
			path = el('path', { class: 'emi-vec' });
			t.after(path);
			marks.set(t, path);
		}
		const cs = getComputedStyle(spans[0]);
		path.style.stroke = cs.fill;
		path.setAttribute('visibility', t.getAttribute('visibility') ?? 'visible');
		path.setAttribute('opacity', t.getAttribute('opacity') ?? '1');
		let d = '';
		let sw = 1;
		for (const s of spans) {
			if (!s.getNumberOfChars()) continue;
			let a: DOMPoint, b: DOMPoint;
			try {
				a = s.getStartPositionOfChar(0);
				b = s.getEndPositionOfChar(0);
			} catch {
				continue;
			}
			const fs = parseFloat(getComputedStyle(s).fontSize) || 12;
			sw = Math.max(1, 0.085 * fs);
			const cap = CAPS.test(s.textContent ?? '');
			const y = a.y - (cap ? 0.93 : 0.74) * fs;
			const cx = (a.x + b.x) / 2 + (cap ? 0.12 : 0.1) * fs;
			const hw = Math.max(0.24 * fs, Math.abs(b.x - a.x) / 2);
			const h = 0.15 * fs;
			d += `M${f1(cx - hw)} ${f1(y)} H${f1(cx + hw)} M${f1(cx + hw - h)} ${f1(y - h)} L${f1(cx + hw)} ${f1(y)} L${f1(cx + hw - h)} ${f1(y + h)} `;
		}
		path.setAttribute('d', d.trim());
		path.style.strokeWidth = `${sw.toFixed(2)}px`;
	}
};

/** Draws the arrows now, after the fonts load and on every resize of the figure. */
export const vecAuto = (root: Element) => {
	vecArrows(root);
	document.fonts?.ready.then(() => vecArrows(root));
	new ResizeObserver(() => vecArrows(root)).observe(root.closest('figure') ?? root);
};

/**
 * SVG markup of a label: parts are plain strings or [letter, index?, vector?]; the letter is italic, the index is a
 * subscript, a vector letter gets the class t-vec (its arrow comes from vecArrows).
 */
export type Part = string | [string, string?, boolean?];
export const lab = (parts: Part[]) =>
	parts
		.map((p) => {
			if (typeof p === 'string') return p;
			const [s, i, v] = p;
			return `<tspan class="t-i${v ? ' t-vec' : ''}">${s}</tspan>` + (i ? `<tspan dy="3" font-size="0.72em">${i}</tspan><tspan dy="-3">​</tspan>` : '');
		})
		.join('');

/** An arrow head (filled triangle) at (x, y) pointing along (ux, uy), as path data. */
export const head = (x: number, y: number, ux: number, uy: number, l = 9, w = 4.5) => {
	const L = Math.hypot(ux, uy) || 1;
	const a = ux / L;
	const b = uy / L;
	const bx = x - a * l;
	const by = y - b * l;
	return `M${f1(x)} ${f1(y)}L${f1(bx - b * w)} ${f1(by + a * w)}L${f1(bx + b * w)} ${f1(by - a * w)}Z`;
};

/** Russian number: decimal comma, real minus, `d` digits, trailing zeros kept. */
export const num = (v: number, d = 2) => {
	const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',');
	return s.replace('-', '−');
};
/** Like num, but without trailing zeros. */
export const numT = (v: number, d = 3) => {
	let s = num(v, d);
	if (s.includes(',')) s = s.replace(/0+$/, '').replace(/,$/, '');
	return s === '−0' ? '0' : s;
};
