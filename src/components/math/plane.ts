/**
 * The coordinate plane of the graphs in «Математика в физике»: where a value stands, the numbers on the axes, the points of a curve.
 * No DOM here: Plane.astro draws the axes at build time, live.ts everything that moves, both from the same rules.
 */
export type Pt = [number, number];
export type Color = 'blue' | 'gold' | 'red' | 'green' | 'violet' | 'ink';
export interface Axis {
	min?: number;
	max: number;
	/** the distance between two lines of the grid */
	step: number;
	/** numbers at every n-th line of the grid (default 1) */
	every?: number;
	/** the quantity: «t», «υ» with the index «x» */
	letter: string;
	sub?: string;
	unit?: string;
	/** other texts instead of the numbers, by value: { 3.14159: 'π' } */
	names?: Record<string, string>;
}
export interface PlaneSpec {
	/** the place of the values in the drawing: x, y, width, height; the numbers and the names stand outside of it */
	box: [number, number, number, number];
	x: Axis;
	y: Axis;
	/** the numbers of the horizontal axis stand under the lower edge, not at the axis: for curves that cross it often */
	foot?: boolean;
}

/** 1.5 → «1,5», -2 → «−2», without trailing zeros. */
export const num = (v: number, digits = 3): string => {
	const r = Math.round(v * 10 ** digits) / 10 ** digits;
	return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−');
};

export const planeScale = ({ box: [bx, by, bw, bh], x, y }: PlaneSpec) => {
	const x0 = x.min ?? 0;
	const y0 = y.min ?? 0;
	const kx = bw / (x.max - x0);
	const ky = bh / (y.max - y0);
	return {
		X: (v: number) => bx + (v - x0) * kx,
		Y: (v: number) => by + bh - (v - y0) * ky,
		/** back from the drawing to the values */
		x: (px: number) => x0 + (px - bx) / kx,
		y: (py: number) => y0 + (by + bh - py) / ky,
	};
};

const steps = (a: Axis) => {
	const list: { v: number; n: number }[] = [];
	for (let n = Math.ceil((a.min ?? 0) / a.step - 1e-9); n * a.step <= a.max + 1e-9; n++) list.push({ v: n * a.step, n });
	return list;
};
const label = (a: Axis, v: number) => Object.entries(a.names ?? {}).find(([k]) => Math.abs(Number(k) - v) < a.step * 1e-3)?.[1] ?? num(v);
const f = (v: number) => v.toFixed(1);

/** The letter of a quantity with its index and unit, as the parts of an SVG text. */
export const letter = (a: Pick<Axis, 'letter' | 'sub' | 'unit'>) =>
	`<tspan class="t-i">${a.letter}</tspan>${a.sub ? `<tspan class="pl__sub${/[а-яё]/i.test(a.sub) ? ' is-word' : ''}" dy="4">${a.sub}</tspan>` : ''}${a.unit ? `<tspan${a.sub ? ' dy="-4"' : ''}>, ${a.unit}</tspan>` : ''}`;

/** The grid, the axes with arrows, the numbers and the names, as SVG markup. An axis stands at the zero of the other one, or at its lowest value. */
export const axes = (spec: PlaneSpec): string => {
	const { box, x, y, foot } = spec;
	const [bx, by, bw, bh] = box;
	const { X, Y } = planeScale(spec);
	const zx = X(Math.max(x.min ?? 0, 0));
	const zy = Y(Math.max(y.min ?? 0, 0));
	const [r, b] = [bx + bw, by + bh];
	const grid = steps(x).map(({ v }) => `M${f(X(v))} ${f(by)}V${f(b)}`).join('') + steps(y).map(({ v }) => `M${f(bx)} ${f(Y(v))}H${f(r)}`).join('');
	const out = [
		`<path class="pl__grid" d="${grid}"/>`,
		`<path class="pl__axis" d="M${f(zx)} ${f(b)}V${f(by - 10)}M${f(bx)} ${f(zy)}H${f(r + 8)}"/>`,
		`<path class="pl__head" d="M${f(zx)} ${f(by - 16)}l-3.6 8h7.2zM${f(r + 14)} ${f(zy)}l-8 -3.6v7.2z"/>`,
	];
	const numbered = (a: Axis) => steps(a).filter(({ n }) => n % (a.every ?? 1) === 0);
	const ny = foot ? b + 15 : zy + 15;
	for (const { v } of numbered(x)) if (Math.abs(v) > 1e-9 || foot) out.push(`<text class="pl__n t-halo" x="${f(X(v))}" y="${f(ny)}" text-anchor="middle">${label(x, v)}</text>`);
	for (const { v } of numbered(y)) if (Math.abs(v) > 1e-9) out.push(`<text class="pl__n t-halo" x="${f(zx - 6)}" y="${f(Y(v) + 4)}" text-anchor="end">${label(y, v)}</text>`);
	if (!foot && zy < b + 1 && zx > bx - 1) out.push(`<text class="pl__n t-halo" x="${f(zx - 6)}" y="${f(zy + 14)}" text-anchor="end">0</text>`);
	out.push(`<text class="pl__name t-halo" x="${f(zx + 9)}" y="${f(by - 7)}">${letter(y)}</text>`);
	out.push(`<text class="pl__name t-halo" x="${f(r + 14)}" y="${f(zy - 9)}" text-anchor="end">${letter(x)}</text>`);
	return out.join('');
};

/** The part of the piece from a to b that lies between y0 and y1, or null. */
const clip = (a: Pt, b: Pt, y0: number, y1: number): [Pt, Pt] | null => {
	let [t0, t1] = [0, 1];
	const d = b[1] - a[1];
	for (const [p, q] of [[-d, a[1] - y0], [d, y1 - a[1]]]) {
		if (Math.abs(p) < 1e-12) {
			if (q < 0) return null;
		} else if (p < 0) t0 = Math.max(t0, q / p);
		else t1 = Math.min(t1, q / p);
	}
	const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + d * t];
	return t0 < t1 ? [at(t0), at(t1)] : null;
};
/** A polyline in the values of the axes → the path in the drawing; what leaves the plane above or below is cut off. */
export const pathOf = (spec: PlaneSpec, pts: Pt[]): string => {
	const { X, Y } = planeScale(spec);
	const [y0, y1] = [spec.y.min ?? 0, spec.y.max];
	let d = '';
	let last: Pt | null = null;
	for (let i = 1; i < pts.length; i++) {
		const [a, b] = [pts[i - 1], pts[i]];
		const piece = [...a, ...b].every(Number.isFinite) ? clip(a, b, y0, y1) : null;
		if (!piece) {
			last = null;
			continue;
		}
		const joined = last && Math.hypot(last[0] - piece[0][0], last[1] - piece[0][1]) < 1e-9;
		d += `${joined ? '' : `M${f(X(piece[0][0]))} ${f(Y(piece[0][1]))}`}L${f(X(piece[1][0]))} ${f(Y(piece[1][1]))}`;
		last = piece[1];
	}
	return d;
};
/** Points of a curve y = fn(x) between two values of x. */
export const sample = (fn: (x: number) => number, from: number, to: number, n = 120): Pt[] =>
	Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map((x) => [x, fn(x)]);
/** The figure between a line of points and the level `base`: for the area under a graph. */
export const areaOf = (spec: PlaneSpec, pts: Pt[], base = 0): string => {
	const { X, Y } = planeScale(spec);
	const cut = (v: number) => Math.min(spec.y.max, Math.max(spec.y.min ?? 0, v));
	return `M${f(X(pts[0][0]))} ${f(Y(base))}${pts.map(([x, y]) => `L${f(X(x))} ${f(Y(cut(y)))}`).join('')}L${f(X(pts[pts.length - 1][0]))} ${f(Y(base))}Z`;
};
