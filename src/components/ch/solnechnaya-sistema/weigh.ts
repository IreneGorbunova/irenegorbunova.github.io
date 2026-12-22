/**
 * The task «Найдите массу планеты по её спутнику»: a moon on a circular orbit seen edge-on. x(t) = a·sin(2πt/T + φ); for cos(…) > 0 the moon is in
 * front of the planet, otherwise behind it. The mass M = 4π²a³/(GT²). Orbits and radii from bodies.ts, a in thousands of km rounded as a pupil reads it.
 */
import { DAY, G, MOONS, bodyOf, type Body, type Moon } from './bodies';

export interface Case {
	planet: Body;
	moon: Moon;
	/** half of the field of view, тыс. км */
	field: number;
	/** the ruler: a number at every `big`, a tick at every `small` */
	big: number;
	small: number;
	/** the clock: hours or days, and its decimals */
	unit: 'ч' | 'сут';
	digits: number;
	phi: number;
}
const kase = (moon: string, field: number, big: number, small: number, unit: Case['unit'], digits: number, phi: number): Case => {
	const m = MOONS.find((o) => o.name === moon)!;
	return { moon: m, planet: bodyOf(m.planet), field, big, small, unit, digits, phi };
};
export const CASES: Case[] = [kase('Ио', 500, 250, 50, 'ч', 1, 0.6), kase('Фобос', 12, 4, 1, 'ч', 2, 2), kase('Титан', 1400, 700, 100, 'сут', 2, 4), kase('Титания', 500, 250, 50, 'сут', 2, 1.2), kase('Тритон', 400, 200, 50, 'сут', 2, 5.1)];

/** Whole turns that the slider of the time covers. */
export const TURNS = 3;
export const place = (c: Case, t: number) => {
	const f = (2 * Math.PI * t) / c.moon.T + c.phi;
	return { x: c.moon.a * Math.sin(f), front: Math.cos(f) > 0 };
};
/** Period in the units of the clock. */
export const clock = (c: Case, t: number) => (c.unit === 'ч' ? t * 24 : t);
/** Mass in 10²⁴ кг from a in thousands of km and T in days. */
export const mass = (a: number, T: number) => (4 * Math.PI ** 2 * (a * 1e6) ** 3) / (G * (T * DAY) ** 2) / 1e24;

/** «1900», «1 898», «1,9·10³», «1,9e3», «1,9*10^3» → 1900; NaN for anything else. */
export const parse = (s: string) => {
	const m = s.trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/[·*×xх]10\^?/i, 'e').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)));
	return /^\d*\.?\d+(e[+-]?\d+)?$|^\d+\.$/i.test(m) ? parseFloat(m) : NaN;
};
export type Verdict = 'right' | 'units' | 'half' | 'span' | 'far';
/** Right within 7 %. Half a period instead of a whole one gives M·4 (twice the period M/4), the whole swing instead of a gives M·8 (half of a M/8). */
export const judge = (c: Case, M: number): Verdict => {
	const q = (M > 1e20 ? M / 1e24 : M) / c.planet.M; // an answer in kilograms is as good
	const near = (v: number, tol = 0.12) => Math.abs(q / v - 1) < tol;
	if (near(1, 0.07)) return 'right';
	const l = Math.log10(q);
	if (Math.abs(l) > 2.5 && Math.abs(l / 3 - Math.round(l / 3)) < 0.03) return 'units';
	if (near(4) || near(1 / 4)) return 'half';
	if (near(8) || near(1 / 8)) return 'span';
	return Math.abs(l) > 2.5 ? 'units' : 'far';
};
