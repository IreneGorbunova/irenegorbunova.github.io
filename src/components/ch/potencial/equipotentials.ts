/**
 * The maps of PotentialMapTask.astro: potentials in volts as functions of a place in the drawing (units of its viewBox, y down) and their
 * equipotential lines, traced point by point, so the lines, the values and the answers come from the same fields.
 */
export type Pt = [number, number];
export type Field = (x: number, y: number) => number;
export interface Charge {
	x: number;
	y: number;
	/** kq in volts times units of the drawing */
	kq: number;
}

export const VIEW = { w: 340, h: 280 };
export const pointCharges = (charges: Charge[]): Field => (x, y) => charges.reduce((sum, c) => sum + c.kq / Math.hypot(x - c.x, y - c.y), 0);

/**
 * A metal mast that stands on the ground in a uniform field: half of a long conducting ellipsoid of revolution, height `a`, radius `b` at the
 * ground. φ = −E₀h·(1 − Q(ξ)/Q(ξ₀)) with Q(ξ) = arcth(1/ξ) − 1/ξ, the exact solution; ξ = (r₁ + r₂)/2c by the distances to the foci, c² = a² − b².
 * `scale`: units of the drawing in a meter; `e0` in volts per meter; the ground and the mast are at zero.
 */
export const mast = ({ x0, ground, a, b, scale, e0 }: { x0: number; ground: number; a: number; b: number; scale: number; e0: number }): Field => {
	const c = Math.sqrt(a * a - b * b);
	const Q = (xi: number) => Math.atanh(1 / xi) - 1 / xi;
	return (x, y) => {
		const [r, h] = [Math.abs(x - x0) / scale, (ground - y) / scale];
		const xi = (Math.hypot(r, h - c) + Math.hypot(r, h + c)) / (2 * c);
		return xi <= a / c ? 0 : -e0 * h * (1 - Q(xi) / Q(a / c));
	};
};

const D = 0.05;
const grad = (f: Field, x: number, y: number): Pt => [(f(x + D, y) - f(x - D, y)) / (2 * D), (f(x, y + D) - f(x, y - D)) / (2 * D)];
/** The modulus of the field, volts per unit of the drawing. */
export const strength = (f: Field, [x, y]: Pt) => Math.hypot(...grad(f, x, y));
/** The nearest place with this potential, going along the field from `p`. */
export const onLevel = (f: Field, level: number, [x, y]: Pt): Pt => {
	for (let i = 0; i < 60; i++) {
		const [gx, gy] = grad(f, x, y);
		const g2 = gx * gx + gy * gy;
		const k = (level - f(x, y)) / g2;
		const step = Math.min(1, 6 / (Math.abs(k) * Math.sqrt(g2) || 1));
		x += gx * k * step;
		y += gy * k * step;
	}
	if (Math.abs(f(x, y) - level) > 1e-3 * Math.max(1, Math.abs(level))) throw new Error(`equipotentials: no line of ${level} В near`);
	return [x, y];
};
const STEP = 2;
const inside = ([x, y]: Pt) => x > -4 && x < VIEW.w + 4 && y > -4 && y < VIEW.h + 4;
/** The line of one potential through a place near `from`: closed, or up to the edges of the drawing. */
export const line = (f: Field, level: number, from: Pt): { pts: Pt[]; closed: boolean } => {
	const start = onLevel(f, level, from);
	const run = (side: 1 | -1) => {
		const pts: Pt[] = [];
		let p = start;
		for (let i = 0; i < 2000; i++) {
			const [gx, gy] = grad(f, p[0], p[1]);
			const g = Math.hypot(gx, gy);
			p = onLevel(f, level, [p[0] - (side * gy * STEP) / g, p[1] + (side * gx * STEP) / g]);
			pts.push(p);
			if (!inside(p)) return { pts, closed: false };
			if (i > 5 && Math.hypot(p[0] - start[0], p[1] - start[1]) < STEP * 0.8) return { pts, closed: true };
		}
		throw new Error(`equipotentials: the line of ${level} В does not end`);
	};
	const there = run(1);
	if (there.closed) return { pts: [start, ...there.pts], closed: true };
	return { pts: [...run(-1).pts.reverse(), start, ...there.pts], closed: false };
};
export const path = (l: { pts: Pt[]; closed: boolean }) => `M${l.pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${l.closed ? 'Z' : ''}`;
/** The part of a line between its points nearest to `a` and `b`, the shorter way round. */
export const between = (l: { pts: Pt[]; closed: boolean }, a: Pt, b: Pt): Pt[] => {
	const near = (p: Pt) => l.pts.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(l.pts[best][0] - p[0], l.pts[best][1] - p[1]) ? i : best), 0);
	const [i, j] = [near(a), near(b)];
	const direct = i <= j ? l.pts.slice(i, j + 1) : l.pts.slice(j, i + 1).reverse();
	if (!l.closed || direct.length <= l.pts.length / 2) return direct;
	return i <= j ? [...l.pts.slice(0, i + 1).reverse(), ...l.pts.slice(j).reverse()] : [...l.pts.slice(i), ...l.pts.slice(0, j + 1)];
};
