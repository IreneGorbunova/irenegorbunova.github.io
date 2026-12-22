/**
 * The motion of the Moon for the figures of «Луна» (grade 11): pure functions, angles in degrees, time in days unless said otherwise.
 * Periods: Moon Fact Sheet of NASA; the mean elements and the largest periodic terms of the Moon's longitude, latitude and distance:
 * J. Meeus, Astronomical Algorithms, chapters 25 and 47. With these terms the heights at the new and full moons of 2026–2027 agree with the
 * full table (syzygies.json) within 0,5 тыс. км.
 */
const RAD = Math.PI / 180;
const sin = (a: number) => Math.sin(a * RAD);
const cos = (a: number) => Math.cos(a * RAD);
export const mod = (a: number, n = 360) => ((a % n) + n) % n;
/** An angle brought to −180…180°. */
export const wrap = (a: number) => mod(a + 180) - 180;

// ---- months
export const SIDEREAL = 27.32166;
export const YEAR = 365.25636;
/** The synodic month: 1/S = 1/T − 1/T⊕. */
export const SYNODIC = 1 / (1 / SIDEREAL - 1 / YEAR);
/** The elongation (0 new moon, 180 full moon) at the age `age`, mean motion. */
export const elongation = (age: number) => mod((360 * age) / SYNODIC);
/** The lit part of the disc at the elongation e. */
export const litShare = (e: number) => (1 - cos(e)) / 2;

// ---- the Moon in the sky, declination 0
/** The time of day, h, when the Moon of the given age stands in the south: 12 + 24·τ/S. */
export const transit = (age: number) => mod(12 + (24 * age) / SYNODIC, 24);
/**
 * A body on the celestial equator seen from the latitude `phi` at the hour angle H (0 in the south, 90 when it sets):
 * height sin h = cos φ·cos H; azimuth from the south, + to the west, tg A = sin H/(cos H·sin φ); `turn`, by which its disc is turned clockwise
 * against the disc in the south, tg q = sin H/tg φ.
 */
export const inSky = (H: number, phi = 55) => ({
	h: Math.asin(cos(phi) * cos(H)) / RAD,
	A: Math.atan2(sin(H), cos(H) * sin(phi)) / RAD,
	turn: Math.atan2(sin(H), Math.tan(phi * RAD)) / RAD,
});

// ---- libration
export const LIB = { lon: 7.9, lat: 6.7, anomalistic: 27.5546, draconic: 27.2122 };
/** The point of the Moon in the middle of its disc after `day` days: true amplitudes, the phase of the latitude is arbitrary. */
export const libration = (day: number) => ({ lon: LIB.lon * sin((360 * day) / LIB.anomalistic), lat: LIB.lat * Math.sin((2 * Math.PI * day) / LIB.draconic + 1.3) });

// ---- true positions by date
/** Julian centuries from J2000 to a moment given in ms (Date), UTC. */
const century = (ms: number) => (ms / 86400000 + 2440587.5 - 2451545) / 36525;
export interface Place {
	sun: number; // longitude of the Sun as seen from the Earth
	moon: number; // longitude of the Moon
	node: number; // longitude of the ascending node
	z: number; // height of the Moon over the plane of the Earth's orbit, тыс. км
}
export const place = (ms: number): Place => {
	const T = century(ms);
	const Lp = 218.3165 + 481267.8812 * T;
	const D = 297.8502 + 445267.1114 * T;
	const M = 357.5291 + 35999.0503 * T;
	const A = 134.9634 + 477198.8675 * T;
	const F = 93.2721 + 483202.0175 * T;
	const lat = 5.128 * sin(F) + 0.281 * sin(A + F) + 0.278 * sin(A - F) + 0.173 * sin(2 * D - F) + 0.055 * sin(2 * D - A + F) + 0.046 * sin(2 * D - A - F) + 0.033 * sin(2 * D + F);
	const r = 385.001 - 20.905 * cos(A) - 3.699 * cos(2 * D - A) - 2.956 * cos(2 * D) - 0.57 * cos(2 * A);
	return {
		sun: mod(280.4607 + 36000.7698 * T + 1.915 * sin(M) + 0.02 * sin(2 * M)),
		moon: mod(Lp + 6.289 * sin(A) + 1.274 * sin(2 * D - A) + 0.658 * sin(2 * D) + 0.214 * sin(2 * A) - 0.185 * sin(M) - 0.114 * sin(2 * F)),
		node: mod(125.0445 - 1934.1363 * T),
		z: r * sin(lat),
	};
};
