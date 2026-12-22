/**
 * The counting of a short-lived source for the task «which nuclide is in the ampoule». Pure functions, no DOM.
 *
 *   rate(t) = b + n₀·2^(−t/T), имп/мин: b the background, n₀ what the counter gets from the ampoule at t = 0
 *   a point: the pulses of one interval Δt, a random number of the Poisson law with the mean rate·Δt, divided by Δt; it stands at the middle
 *   of its interval
 *   the background: the pulses of 10 minutes without the ampoule, divided by 10
 *
 * Half-lives, minutes: NUBASE2020.
 */
import { left } from './nuclides';

export interface Isotope {
	name: string;
	genitive: string;
	T: number; // мин
}
export const ISOTOPES: Isotope[] = [
	{ name: 'кислород-15', genitive: 'кислорода-15', T: 2.04 },
	{ name: 'азот-13', genitive: 'азота-13', T: 10.0 },
	{ name: 'углерод-11', genitive: 'углерода-11', T: 20.3 },
	{ name: 'йод-128', genitive: 'йода-128', T: 25.0 },
	{ name: 'галлий-68', genitive: 'галлия-68', T: 67.8 },
	{ name: 'фтор-18', genitive: 'фтора-18', T: 110 },
];
/** An ampoule: the index of its isotope, n₀ and b in имп/мин, the interval and the length of the measurement in minutes. */
export interface Ampoule {
	iso: number;
	n0: number;
	b: number;
	dt: number;
	span: number;
}
export const AMPOULES: Ampoule[] = [
	{ iso: 2, n0: 5200, b: 900, dt: 2, span: 100 },
	{ iso: 0, n0: 6000, b: 800, dt: 0.2, span: 10 },
	{ iso: 5, n0: 5600, b: 1000, dt: 10, span: 400 },
	{ iso: 1, n0: 4800, b: 600, dt: 1, span: 40 },
	{ iso: 4, n0: 4400, b: 700, dt: 5, span: 240 },
];

/** A random number of the Poisson law with the given mean (all means here are above 100, where the normal law is a good stand-in). */
export const poisson = (mean: number, random: () => number) => Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())));

/** What the ampoule alone gives at the time t, имп/мин. */
export const source = (a: Ampoule, t: number) => a.n0 * left(t, ISOTOPES[a.iso].T);
export const background = (a: Ampoule, random: () => number) => poisson(10 * a.b, random) / 10;
export interface Point {
	t: number; // мин
	n: number; // имп/мин
}
export const measure = (a: Ampoule, random: () => number): Point[] =>
	Array.from({ length: Math.round(a.span / a.dt) }, (_, i) => {
		const t = (i + 0.5) * a.dt;
		return { t, n: poisson((a.b + source(a, t)) * a.dt, random) / a.dt };
	});
/** The half-life that a reader finds: from the first point to the one whose count, less `minus`, is nearest to a half of the first. */
export const readOff = (points: Point[], minus: number) => {
	const half = (points[0].n - minus) / 2;
	const p = points.reduce((a, q) => (Math.abs(q.n - minus - half) < Math.abs(a.n - minus - half) ? q : a));
	return p.t - points[0].t;
};
/** The isotope whose half-life is nearest to `T` (by the ratio). */
export const nearest = (T: number) => ISOTOPES.reduce((a, q, i) => (Math.abs(Math.log(q.T / T)) < Math.abs(Math.log(ISOTOPES[a].T / T)) ? i : a), 0);
