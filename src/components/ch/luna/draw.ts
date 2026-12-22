/** Client helpers of the figures of «Луна» (grade 11): sky, bodies, arrows, the seat of a globe. The shared ones are re-exported, not copied. */
import { mk, f1 } from '../radiosvyaz/ui';
import { rng } from '../g7/kit';
import { scheme as layout } from '../izluchenie-i-spektry/ui';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, segment, rng } from '../g7/kit';
export { poly, lab, vecArrows, vecAuto } from '../mehanicheskie-kolebaniya/mk';
export { uid } from '../izluchenie-i-spektry/ui';

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** scheme() with the phone layout exactly where MnStyles gives the drawing its phone height, below 34rem. */
export const scheme = (svg: SVGSVGElement, render: (W: number, H: number, narrow: boolean) => void) => layout(svg, (W, H) => render(W, H, W <= 544), 560);
type Anchor = 'start' | 'middle' | 'end';
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor }, s);
/** A label with letters, indices and vectors: `html` comes from lab(). */
export const labelHtml = (p: Element, html: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => {
	const t = label(p, '', x, y, cls, anchor);
	t.innerHTML = html;
	return t;
};
export const moveTo = (t: Element, x: number, y: number) => {
	t.setAttribute('x', f1(x));
	t.setAttribute('y', f1(y));
};

export type Box = [x0: number, y0: number, x1: number, y1: number];
/** The box around a disc. */
export const discBox = (x: number, y: number, r: number): Box => [x - r, y - r, x + r, y + r];
const common = (a: Box, b: Box) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
/**
 * A centered label that looks for a free place: put() gets the possible places (middle of the baseline, the best first), the boxes to keep clear of
 * and points of a line that it should not cover. It takes the first free place, or the least covered one, stays there while that is free, so it does not jump
 * while the bodies move, and returns its box. The frame is 0 … W, 0 … H.
 */
export const freeLabel = (t: SVGTextElement, W: number, H: number) => {
	const w = t.getComputedTextLength() / 2 + 2;
	let last = 0;
	return (places: [number, number][], taken: Box[], line: [number, number][] = []): Box => {
		const box = ([x, y]: [number, number]): Box => [x - w, y - 11, x + w, y + 4];
		const cost = (p: [number, number]) => {
			const b = box(p);
			const out = Math.max(0, 2 - b[0]) + Math.max(0, 2 - b[1]) + Math.max(0, b[2] - W + 2) + Math.max(0, b[3] - H + 2);
			return 40 * out + taken.reduce((s, q) => s + common(b, q), 0) + 3 * line.filter(([x, y]) => x > b[0] && x < b[2] && y > b[1] && y < b[3]).length;
		};
		const costs = places.map(cost);
		if (costs[last] > 0) last = costs.indexOf(Math.min(...costs));
		moveTo(t, ...places[last]);
		return box(places[last]);
	};
};

/** Stars over W × H; `free` says where none may stand. */
export const stars = (p: Element, W: number, H: number, seed = 7, free: (x: number, y: number) => boolean = () => true) => {
	const g = mk(p, 'g');
	const rnd = rng(seed);
	for (let i = 0; i < (W * H) / 2600; i++) {
		const [x, y, b] = [rnd() * W, rnd() * H, rnd()];
		if (free(x, y)) mk(g, 'circle', { fill: 'hsl(225 60% 92%)', cx: f1(x), cy: f1(y), r: (0.35 + 0.75 * b ** 3).toFixed(2), opacity: (0.35 + 0.5 * b).toFixed(2) });
	}
	return g;
};
export const sun = (p: Element, x: number, y: number, r: number, glow = 1.8) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)})` });
	mk(g, 'circle', { class: 'mn-glow', r: f1(r * glow) });
	mk(g, 'circle', { class: 'mn-glow', r: f1(r * (1 + (glow - 1) / 2)) });
	mk(g, 'circle', { class: 'mn-sun', r: f1(r) });
	return g;
};
/** A body seen from above the orbit as two halves around (0, 0): lit to the right, dark to the left; turn(deg) points the lit half (clockwise). */
export const halves = (p: Element, r: number, body: 'earth' | 'moon') => {
	const g = mk(p, 'g');
	const half = mk(g, 'g');
	mk(half, 'circle', { class: body === 'earth' ? 'mn-unlit-earth' : 'mn-unlit', r: f1(r) });
	mk(half, 'path', { class: `mn-lit-${body}`, d: `M0 ${f1(-r)}A${f1(r)} ${f1(r)} 0 0 1 0 ${f1(r)}Z` });
	return {
		g,
		at: (x: number, y: number) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`),
		turn: (deg: number) => half.setAttribute('transform', `rotate(${f1(deg)})`),
	};
};
/** The Earth seen from above the North Pole: the continents around it, simplified, as [parts of the radius, longitude in degrees]. */
const LAND: [number, number][][] = [
	// Eurasia, north of 20°
	[[0.75, -9], [0.66, 0], [0.5, 8], [0.33, 25], [0.36, 60], [0.23, 100], [0.31, 140], [0.4, 178], [0.5, 162], [0.55, 140], [0.72, 122], [0.92, 108], [0.94, 90], [0.96, 78], [0.86, 68], [0.9, 52], [0.8, 36], [0.72, 27], [0.75, 12]],
	// Africa north of the equator
	[[0.81, -6], [0.8, 10], [0.85, 32], [0.97, 43], [1, 48], [1, 10], [0.98, -10], [0.94, -17]],
	// North America
	[[0.42, -165], [0.33, -140], [0.35, -100], [0.45, -80], [0.55, -58], [0.72, -72], [0.88, -81], [0.95, -97], [0.98, -88], [0.96, -105], [0.82, -117], [0.68, -124], [0.5, -140]],
	// Greenland
	[[0.12, -40], [0.2, -65], [0.45, -46], [0.3, -22]],
];
export const earthPolar = (p: Element, r: number) => {
	const g = mk(p, 'g');
	mk(g, 'circle', { class: 'mn-sea', r: f1(r) });
	for (const l of LAND) mk(g, 'path', { class: 'mn-land', 'stroke-linejoin': 'round', d: `M${l.map(([q, a]) => `${f1(q * r * Math.cos((a * Math.PI) / 180))} ${f1(-q * r * Math.sin((a * Math.PI) / 180))}`).join('L')}Z` });
	return g;
};

/** An arrow of the color `color`: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, color?: string, h = 9, w = 4.5) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const s = mk(g, 'path', { class: 'mn-ar' });
	const t = mk(g, 'path', { class: 'mn-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};

/** Puts a canvas over the circle (x, y, r) of the drawing W × H beside it. */
export const seat = (c: HTMLElement, W: number, H: number, x: number, y: number, r: number) => {
	c.style.left = `${((x - r) / W) * 100}%`;
	c.style.top = `${((y - r) / H) * 100}%`;
	c.style.width = `${((2 * r) / W) * 100}%`;
};
/** Path data of an arc of the circle (x, y, r) between two angles, rad, counterclockwise as seen (y down). */
export const arc = (x: number, y: number, r: number, a: number, b: number) =>
	`M${f1(x + r * Math.cos(a))} ${f1(y - r * Math.sin(a))}A${f1(r)} ${f1(r)} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 0 : 1} ${f1(x + r * Math.cos(b))} ${f1(y - r * Math.sin(b))}`;
