/** The rules of «Радианы и синусоида» that several of its pictures and models share: angles, axes marked in π, the wave x = A sin(ωt + φ₀). No DOM here. */
import { sample, type Axis, type Pt } from '../../math/plane';

export const TAU = 2 * Math.PI;
export const RAD = Math.PI / 180;

/** An axis of angles in radians from `min` to `max`, both in parts of π; a line of the grid at every quarter of a turn. */
export const angleAxis = (min: number, max: number, letter = 'φ'): Axis => ({
	min: min * Math.PI,
	max: max * Math.PI,
	step: Math.PI / 2,
	letter,
	names: Object.fromEntries(Array.from({ length: 2 * (max - min) + 1 }, (_, i) => min + i / 2).map((n) => [n * Math.PI, piText(2 * n, 2)])),
});

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const reduced = (n: number, d: number) => {
	const g = gcd(Math.abs(n), d);
	return { n: n / g, d: d / g };
};
/** nπ/d as a text: (5, 6) → «5π/6», (−2, 2) → «−π», (0, 4) → «0». */
export function piText(n: number, d: number): string {
	const r = reduced(n, d);
	if (!r.n) return '0';
	return `${r.n < 0 ? '−' : ''}${Math.abs(r.n) === 1 ? '' : Math.abs(r.n)}π${r.d === 1 ? '' : `/${r.d}`}`;
}
/** The absolute value of nπ/d for TeX: (−3, 4) → «\frac{3\pi}{4}». */
export const piTex = (n: number, d: number): string => {
	const r = reduced(Math.abs(n), d);
	const top = `${r.n === 1 ? '' : r.n}\\pi`;
	return !r.n ? '0' : r.d === 1 ? top : `\\frac{${top}}{${r.d}}`;
};

/** The names of the quarters of a period on an axis whose unit is the period. */
const T = '<tspan class="t-i">T</tspan>';
export const PERIOD = { 0.25: `${T}/4`, 0.5: `${T}/2`, 0.75: `3${T}/4`, 1: T, 2: `2${T}` };

export interface Wave {
	/** the amplitude */
	A: number;
	/** the cyclic frequency, rad in a unit of time */
	w: number;
	/** the initial phase, rad */
	f0?: number;
}
export const value = ({ A, w, f0 = 0 }: Wave, t: number) => A * Math.sin(w * t + f0);
export const wavePoints = (w: Wave, from: number, to: number, n = 240): Pt[] => sample((t) => value(w, t), from, to, n);
/** Two waves with the same graph: φ₀ and φ₀ + 2π are not told apart. */
export const sameWave = (a: Wave, b: Wave) => a.A === b.A && a.w === b.w && Math.abs(Math.sin(((a.f0 ?? 0) - (b.f0 ?? 0)) / 2)) < 1e-9;

/** The arc of a circle with the center at zero from the angle a to the angle b (radians, counterclockwise), as points. */
export const arcPoints = (r: number, a: number, b: number): Pt[] => {
	const n = Math.max(2, Math.ceil(Math.abs(b - a) * 24));
	return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((v) => [r * Math.cos(v), r * Math.sin(v)]);
};
