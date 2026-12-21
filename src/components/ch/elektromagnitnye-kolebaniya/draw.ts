/**
 * Drawing helpers of «Электромагнитные колебания» and «Переменный ток»: path strings for school circuit symbols and graphs.
 * Pure string functions, usable in a component's frontmatter and in its client script alike. Units: SVG px.
 */
const n1 = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1));
export const P = (x: number, y: number) => `${n1(x)} ${n1(y)}`;

/** A capacitor in a vertical wire at x: two horizontal plates of width w, centered on y, gap g. */
export const capV = (x: number, y: number, w = 36, g = 12) =>
	`M${P(x - w / 2, y - g / 2)} H${n1(x + w / 2)} M${P(x - w / 2, y + g / 2)} H${n1(x + w / 2)}`;

/** A coil (school symbol: half-circle humps) along a vertical wire at x from y1 down to y2, humps bulging to `side`. */
export const coilV = (x: number, y1: number, y2: number, humps = 4, side: 1 | -1 = 1) => {
	const h = (y2 - y1) / humps;
	let d = `M${P(x, y1)}`;
	for (let k = 1; k <= humps; k++) d += ` A${n1(h / 2)} ${n1(h / 2)} 0 0 ${side > 0 ? 1 : 0} ${P(x, y1 + h * k)}`;
	return d;
};
/** The same coil along a horizontal wire at y from x1 to x2, humps bulging up (side −1) or down (side 1). */
export const coilH = (y: number, x1: number, x2: number, humps = 4, side: 1 | -1 = -1) => {
	const h = (x2 - x1) / humps;
	let d = `M${P(x1, y)}`;
	for (let k = 1; k <= humps; k++) d += ` A${n1(h / 2)} ${n1(h / 2)} 0 0 ${side < 0 ? 1 : 0} ${P(x1 + h * k, y)}`;
	return d;
};

/** A resistor (school rectangle) in a horizontal wire at y, centered on x. */
export const resH = (x: number, y: number, w = 34, h = 12) => `M${P(x - w / 2, y - h / 2)} h${n1(w)} v${n1(h)} h${n1(-w)} Z`;
/** The same in a vertical wire. */
export const resV = (x: number, y: number, w = 12, h = 34) => `M${P(x - w / 2, y - h / 2)} h${n1(w)} v${n1(h)} h${n1(-w)} Z`;

/** A chevron «>» pointing at angle `deg` (0 = right, 90 = down), size s. */
export const chev = (x: number, y: number, deg: number, s = 5) => {
	const a = (deg * Math.PI) / 180;
	const c = Math.cos(a);
	const sn = Math.sin(a);
	const pt = (u: number, v: number) => P(x + u * c - v * sn, y + u * sn + v * c);
	return `M${pt(-s * 0.6, -s)} L${pt(s * 0.6, 0)} L${pt(-s * 0.6, s)}`;
};

/** An arrow from (x1, y1) to (x2, y2): a line and a filled head (two paths: [shaft, head]). */
export const arrow = (x1: number, y1: number, x2: number, y2: number, head = 6) => {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const L = Math.hypot(x2 - x1, y2 - y1);
	const bx = x2 - head * Math.cos(a);
	const by = y2 - head * Math.sin(a);
	const w = head * 0.55;
	const shaft = L > head ? `M${P(x1, y1)} L${P(bx, by)}` : '';
	const tip = `M${P(x2, y2)} L${P(bx - w * Math.sin(a), by + w * Math.cos(a))} L${P(bx + w * Math.sin(a), by - w * Math.cos(a))} Z`;
	return [shaft, tip] as const;
};

/** A graph box: maps (t, v) with t in [0, tMax] and v in [−vMax, vMax] (or [0, vMax] when `half`) into the box. */
export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}
export const mapper = (b: Box, tMax: number, vMax: number, half = false) => {
	const X = (t: number) => b.x + (t / tMax) * b.w;
	const Y = half ? (v: number) => b.y + b.h - (v / vMax) * b.h : (v: number) => b.y + b.h / 2 - (v / vMax) * (b.h / 2);
	return { X, Y, line: (pts: [number, number][]) => pts.map(([t, v], k) => `${k ? 'L' : 'M'}${P(X(t), Y(v))}`).join(' ') };
};
/** Samples f on [0, tMax] at n + 1 points. */
export const sample = (f: (t: number) => number, tMax: number, n = 240): [number, number][] =>
	Array.from({ length: n + 1 }, (_, k) => {
		const t = (tMax * k) / n;
		return [t, f(t)];
	});
/**
 * x positions for n charge signs on a plate centered at cx, filled from the middle outward in pairs and leaving the
 * middle free for the wire: cx ∓ gap, cx ∓ (gap + step), …
 */
export const signSlots = (n: number, cx: number, step = 8, gap = 6) =>
	Array.from({ length: n }, (_, k) => cx + (k % 2 ? 1 : -1) * (gap + step * Math.floor(k / 2)));

/** A round axis maximum ≥ v from the steps 1, 2, 5 × 10ⁿ. */
export const niceMax = (v: number) => {
	const p = 10 ** Math.floor(Math.log10(v));
	return [1, 2, 5, 10].map((k) => k * p).find((m) => m >= v * 0.999) ?? 10 * p;
};
