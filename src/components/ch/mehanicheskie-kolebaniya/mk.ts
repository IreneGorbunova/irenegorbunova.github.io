/**
 * Client drawing helpers of the models of «Механические колебания» (grade 11): springs, arrows, graph scales and
 * Russian numbers. The number format and the vector-label arrows are those of «Электромагнитная индукция»
 * (ch/elektromagnitnaya-indukciya/emi.ts), re-exported, not copied. The physics is in osc.ts.
 */
export { num, numT, lab, vecArrows, vecAuto, head } from '../elektromagnitnaya-indukciya/emi';
import { head } from '../elektromagnitnaya-indukciya/emi';

export const f1 = (v: number) => v.toFixed(1);

/**
 * A horizontal coil spring from x1 to x2 at height y as path data: straight ends of `end` px, then n zigzag coils of
 * half-width w. The coils stretch and squeeze with the length, the ends do not.
 */
export const springH = (x1: number, x2: number, y: number, n = 10, w = 8, end = 8) => {
	const a = x1 + Math.sign(x2 - x1) * end;
	const b = x2 - Math.sign(x2 - x1) * end;
	let d = `M${f1(x1)} ${f1(y)}H${f1(a)}`;
	const step = (b - a) / (2 * n);
	for (let i = 0; i < 2 * n; i++) d += `L${f1(a + step * (i + 0.5))} ${f1(y + (i % 2 ? w : -w))}`;
	return d + `L${f1(b)} ${f1(y)}H${f1(x2)}`;
};
/** The same spring hanging from y1 down to y2 at x. */
export const springV = (y1: number, y2: number, x: number, n = 10, w = 8, end = 8) => {
	const a = y1 + Math.sign(y2 - y1) * end;
	const b = y2 - Math.sign(y2 - y1) * end;
	let d = `M${f1(x)} ${f1(y1)}V${f1(a)}`;
	const step = (b - a) / (2 * n);
	for (let i = 0; i < 2 * n; i++) d += `L${f1(x + (i % 2 ? w : -w))} ${f1(a + step * (i + 0.5))}`;
	return d + `L${f1(x)} ${f1(b)}V${f1(y2)}`;
};

/**
 * Sets an arrow from (x1, y1) to (x2, y2): the shaft stops at the base of the filled head. An arrow shorter than
 * `min` px is hidden (a zero force or velocity has no arrow).
 */
export const setArrow = (shaft: Element, hd: Element, x1: number, y1: number, x2: number, y2: number, h = 9, w = 4.5, min = 3) => {
	const L = Math.hypot(x2 - x1, y2 - y1);
	if (L < min) {
		shaft.setAttribute('d', '');
		hd.setAttribute('d', '');
		return false;
	}
	const k = Math.min(h, L * 0.6);
	const ux = (x2 - x1) / L;
	const uy = (y2 - y1) / L;
	shaft.setAttribute('d', `M${f1(x1)} ${f1(y1)}L${f1(x2 - ux * k * 0.8)} ${f1(y2 - uy * k * 0.8)}`);
	hd.setAttribute('d', head(x2, y2, ux, uy, k, (w * k) / h));
	return true;
};
/** Static arrow markup (shaft + head) in the color class `c` (mk-f, mk-v, …). */
export const arrowSvg = (c: string, x1: number, y1: number, x2: number, y2: number, h = 9, w = 4.5) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const ux = (x2 - x1) / L;
	const uy = (y2 - y1) / L;
	return `<path class="mk-arrow ${c}" d="M${f1(x1)} ${f1(y1)}L${f1(x2 - ux * h * 0.8)} ${f1(y2 - uy * h * 0.8)}"/><path class="mk-h${c.slice(3)}" d="${head(x2, y2, ux, uy, h, w)}"/>`;
};

/** The smallest of 1, 2, 2,5, 5 × 10ⁿ not below v: a round axis maximum. */
export const nice = (v: number) => {
	if (!(v > 0)) return 1;
	const p = 10 ** Math.floor(Math.log10(v));
	for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v * 0.999) return m * p;
	return 10 * p;
};

/** Path data through points [[x, y], …] (already in px). */
export const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');

/** Sets the pressed button of a segment group by its data-v value. */
export const press = (group: Element, v: string) => {
	for (const b of group.querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.v === v));
};
