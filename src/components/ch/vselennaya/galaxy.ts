/**
 * Galaxies as computed dots, no DOM. A galaxy lies in the unit circle, seen from above, y down; it turns clockwise on the screen (the angle grows),
 * so its arms trail: along an arm the angle falls while the radius grows, r = r₀·e^{u·tg(pitch)}.
 */
import { rng } from '../g7/kit';

export type Tone = 'old' | 'young' | 'gas';
/** x, y in radii of the galaxy; size 0 faint, 1 usual, 2 bright. */
export interface Dot {
	x: number;
	y: number;
	size: 0 | 1 | 2;
	tone: Tone;
}
export interface Spiral {
	n?: number;
	seed?: number;
	/** tilt of an arm to the circle, degrees */
	pitch?: number;
	/** half the length of the bar in radii, 0 without a bar */
	bar?: number;
	/** the arms: the angle at which each begins (turns) and its strength */
	arms?: [number, number][];
}
const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export const spiral = ({ n = 700, seed = 3, pitch = 16, bar = 0, arms = [[0, 1], [0.5, 1]] }: Spiral = {}): Dot[] => {
	const r = rng(seed);
	const out: Dot[] = [];
	const put = (x: number, y: number, size: Dot['size'], tone: Tone) => Math.hypot(x, y) < 1.04 && out.push({ x, y, size, tone });
	const from = bar || 0.12;
	const long = Math.log(1 / from) / Math.tan((pitch * Math.PI) / 180);
	const all = arms.reduce((s, a) => s + a[1], 0);
	for (const [turn, k] of arms)
		for (let i = 0; i < (n * 0.68 * k) / all; i++) {
			const u = long * r() ** 0.8;
			const at = from * Math.exp(u * Math.tan((pitch * Math.PI) / 180));
			const a = 2 * Math.PI * turn - u;
			const w = 0.018 + 0.034 * at;
			const g = r();
			put(at * Math.cos(a) + w * normal(r), at * Math.sin(a) + w * normal(r), g < 0.1 ? 2 : g < 0.5 ? 1 : 0, g > 0.93 ? 'gas' : 'young');
		}
	// the disk between the arms and the old stars round the center
	for (let i = 0; i < n * 0.16; i++) {
		const [q, a] = [Math.sqrt(r()), 2 * Math.PI * r()];
		put(q * Math.cos(a), q * Math.sin(a), 0, r() < 0.5 ? 'old' : 'young');
	}
	for (let i = 0; i < n * 0.16; i++) {
		if (bar) {
			const a = 2 * Math.PI * (arms[0][0] ?? 0);
			const [l, w] = [bar * (2 * r() - 1), 0.036 * normal(r)];
			put(l * Math.cos(a) - w * Math.sin(a), l * Math.sin(a) + w * Math.cos(a), r() < 0.3 ? 2 : 1, 'old');
		} else put(0.075 * normal(r), 0.075 * normal(r), r() < 0.3 ? 2 : 1, 'old');
	}
	return out;
};
/** Old stars, denser to the center; `flat` is the short axis against the long one. */
export const elliptical = (n = 700, flat = 0.7, seed = 11): Dot[] => {
	const r = rng(seed);
	return Array.from({ length: n }, () => {
		const [q, a, g] = [r() ** 1.7, 2 * Math.PI * r(), r()];
		return { x: q * Math.cos(a), y: flat * q * Math.sin(a), size: g < 0.12 ? 2 : g < 0.55 ? 1 : 0, tone: 'old' } as Dot;
	});
};
/** Clumps without an order: young stars and gas among the old ones. */
export const irregular = (n = 520, seed = 23): Dot[] => {
	const r = rng(seed);
	const clumps = [[-0.42, -0.16, 0.2, 0.28], [0.12, 0.05, 0.3, 0.34], [0.5, -0.3, 0.13, 0.12], [0.02, 0.5, 0.15, 0.14], [-0.55, 0.32, 0.12, 0.12]];
	return clumps.flatMap(([cx, cy, w, k], c) =>
		Array.from({ length: Math.round(n * k) }, () => {
			const g = r();
			return { x: cx + w * normal(r), y: cy + 0.8 * w * normal(r), size: g < 0.12 ? 2 : g < 0.5 ? 1 : 0, tone: c === 1 && g > 0.35 ? 'old' : g > 0.9 ? 'gas' : 'young' } as Dot;
		}),
	);
};
