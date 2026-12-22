/**
 * Tides, pure functions: hours and radians, angles counterclockwise as seen from the north.
 * The pull of a body on a point of the Earth: a = GM/s², s the distance to the point; near side and center differ by Δa ≈ 2GMR⊕/r³.
 * The water of an ocean without coasts and without delay (the equilibrium tide) stands at the direction θ higher by a share of cos 2(θ − θ_body);
 * the bulges of the Sun have 0,46 of the height of the Moon's, the ratio of the tidal accelerations. Data: Fact Sheets of NASA.
 */
export const G = 6.674e-11;
export const MOON = { M: 7.346e22, r: 3.844e8 };
export const SUN = { M: 1.9885e30, r: 1.496e11 };
export const R_EARTH = 6.371e6;
export const tidal = (b: { M: number; r: number }) => (2 * G * b.M * R_EARTH) / b.r ** 3;
export const SUN_SHARE = tidal(SUN) / tidal(MOON);

const TAU = 2 * Math.PI;
const DAY_SID = 23.9345; // the Earth's turn relative to the stars
const MONTH = 27.32166 * 24;
const YEAR = 365.25636 * 24;
/** Directions at the time t from the start: the city at 06:00 of its solar time, the Moon 75° ahead of the Sun. */
export const START_HOUR = 6;
export const angles = (t: number) => ({ city: -Math.PI / 2 + (TAU * t) / DAY_SID, moon: (75 * Math.PI) / 180 + (TAU * t) / MONTH, sun: (TAU * t) / YEAR });
/** The height of the water at the direction θ, in heights of the Moon's bulge. */
export const height = (theta: number, moon: number, sun: number, withSun: boolean) => Math.cos(2 * (theta - moon)) + (withSun ? SUN_SHARE * Math.cos(2 * (theta - sun)) : 0);
export const level = (t: number, withSun: boolean) => {
	const a = angles(t);
	return height(a.city, a.moon, a.sun, withSun);
};
/** Local solar time of the city, h. */
export const solarTime = (t: number) => {
	const a = angles(t);
	const d = a.city - a.sun;
	return 12 + (24 * Math.atan2(Math.sin(d), Math.cos(d))) / TAU;
};
/** The high waters between t0 and t1. */
export const highs = (t0: number, t1: number, withSun: boolean) => {
	const out: number[] = [];
	const d = 0.1;
	for (let t = t0; t < t1; t += d) {
		const [a, b, c] = [level(t - d, withSun), level(t, withSun), level(t + d, withSun)];
		if (b > a && b >= c) out.push(t + (0.5 * d * (a - c)) / (a - 2 * b + c)); // the top of the parabola through three points
	}
	return out;
};
