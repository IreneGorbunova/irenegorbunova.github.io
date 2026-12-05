/**
 * Helpers of the new pictures and models of «Работа и энергия» (grade 10), client and server side.
 */
/** The path of an arrow's shaft and head from (x1, y1) to (x2, y2); the head (h px) ends at the tip. */
export const arrowD = (x1: number, y1: number, x2: number, y2: number, h = 7) => {
	const L = Math.hypot(x2 - x1, y2 - y1);
	if (L < 0.5) return { shaft: '', head: '' };
	const ux = (x2 - x1) / L;
	const uy = (y2 - y1) / L;
	const hh = Math.min(h, L);
	const bx = x2 - ux * hh;
	const by = y2 - uy * hh;
	const w = hh * 0.45;
	const f = (v: number) => v.toFixed(1);
	return {
		shaft: L > hh ? `M${f(x1)} ${f(y1)} L${f(bx + ux * 0.5)} ${f(by + uy * 0.5)}` : '',
		head: `M${f(x2)} ${f(y2)} L${f(bx - uy * w)} ${f(by + ux * w)} L${f(bx + uy * w)} ${f(by - ux * w)} Z`,
	};
};
/** Sets an arrow made of two paths (shaft, head). */
export const setArrow = (shaft: SVGPathElement, head: SVGPathElement, x1: number, y1: number, x2: number, y2: number, h = 7) => {
	const a = arrowD(x1, y1, x2, y2, h);
	shaft.setAttribute('d', a.shaft);
	head.setAttribute('d', a.head);
};
/**
 * A small arrow over the letters of a vector label (the indexes `at` of the characters of the text's content), in the
 * color class `cls` (me-s-…), with a halo; drawn after the text, measured from the glyphs. Call again after the label
 * moves: the old arrow is replaced.
 */
export const vecMark = (t: SVGTextElement, at: number[], cls: string) => {
	const NS = 'http://www.w3.org/2000/svg';
	const id = t.dataset.vecId ?? (t.dataset.vecId = Math.random().toString(36).slice(2, 8));
	for (const o of (t.parentNode as Element).querySelectorAll(`[data-vec-of="${id}"]`)) o.remove();
	if (!t.textContent?.trim() || getComputedStyle(t).display === 'none') return;
	const f = (v: number) => v.toFixed(1);
	let d = '';
	for (const i of at) {
		let r: DOMRect;
		try {
			r = t.getExtentOfChar(i);
		} catch {
			continue;
		}
		if (!r.width) continue;
		const ch = (t.textContent ?? '')[i] ?? 'A';
		const low = /[acegmnopqrsuvwxyz]/.test(ch);
		const y = r.y + r.height * (low ? 0.42 : 0.21) - 3.2;
		const x0 = r.x + 1.2;
		const x1 = r.x + r.width + 1.6;
		d += `M${f(x0)} ${f(y)} H${f(x1)} M${f(x1 - 3)} ${f(y - 2.2)} L${f(x1)} ${f(y)} L${f(x1 - 3)} ${f(y + 2.2)} `;
	}
	if (!d) return;
	// t.after puts each path right after the text: the colored arrow first, then the halo before it
	for (const c of [`me-vec ${cls}`, 'me-vec me-vec--halo']) {
		const p = document.createElementNS(NS, 'path');
		p.setAttribute('class', c);
		p.setAttribute('d', d);
		p.dataset.vecOf = id;
		t.after(p);
	}
};
