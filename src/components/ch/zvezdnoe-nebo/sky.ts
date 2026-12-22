/**
 * The physics of «Звёздное небо. Телескопы» (grade 11), without DOM. Angles in degrees unless a comment says otherwise, times in ms (Unix),
 * distances in а.е.
 *
 * PLANETS. Elements of JPL (solnechnaya-sistema/bodies.ts) → the point on the ellipse (orbits.ts, onEllipse) → turned by ω, i, Ω into the
 * ecliptic of J2000 → minus the Earth → longitude and latitude seen from the Earth, the angle to the Sun (elongation), the distance. Constant
 * elements: against JPL Horizons the longitudes of 2024–2028 are right within 0,1°. The time of flight of light is left out.
 * STARS. sin h = sin φ·sin δ + cos φ·cos δ·cos t, t the hour angle (draw.ts, onSphere); above the horizon for 2·arccos(−tg φ·tg δ)/15° hours. Culminations: the upper
 * one at 90° − |φ − δ| (to the south of the zenith when δ < φ), the lower one at |φ + δ| − 90°. No refraction.
 * THE SUN. Longitude of date: mean longitude and the equation of the center (e = 0,0167), right within 0,01°.
 * A TELESCOPE. Light ∝ D²; radius of the spot 1,22λ/D at 550 нм (difrakciya-sveta/df.ts), near the ground not less than 1″ (trembling air); faintest star
 * m = 2,1 + 5·lg D(мм) for the eye at the eyepiece: 6,3 for the pupil of 7 мм.
 */
import { spotRadius } from '../difrakciya-sveta/df';
import { bodyOf, type Body } from '../solnechnaya-sistema/bodies';
import { onEllipse, yearsAt } from '../solnechnaya-sistema/orbits';

export const RAD = Math.PI / 180;
export const DAY_MS = 86400e3;
/** Tilt of the ecliptic to the celestial equator. */
export const EPS = 23.44;
const sin = (a: number) => Math.sin(a * RAD);
const cos = (a: number) => Math.cos(a * RAD);
const asin = (v: number) => Math.asin(Math.min(1, Math.max(-1, v))) / RAD;
const acos = (v: number) => Math.acos(Math.min(1, Math.max(-1, v))) / RAD;
export const turn = (a: number) => ((a % 360) + 360) % 360;
/** An angle in −180 … 180. */
export const half = (a: number) => turn(a + 180) - 180;

// ------------------------------------------------------------------------------------------------ ecliptic and equator
export const toEcliptic = (ra: number, dec: number) => ({
	lon: turn(Math.atan2(sin(ra) * cos(EPS) * cos(dec) + sin(dec) * sin(EPS), cos(ra) * cos(dec)) / RAD),
	lat: asin(sin(dec) * cos(EPS) - cos(dec) * sin(EPS) * sin(ra)),
});

// ------------------------------------------------------------------------------------------------ planets
type V3 = [number, number, number];
/** Heliocentric place in the ecliptic of J2000, x to the vernal equinox. */
export const helio = (b: Body, ms: number): V3 => {
	const { r, nu } = onEllipse(b.a, b.e, ((b.L0 - b.w) * RAD + (2 * Math.PI * yearsAt(ms)) / b.T));
	const u = b.w - b.node + nu / RAD;
	return [r * (cos(b.node) * cos(u) - sin(b.node) * sin(u) * cos(b.i)), r * (sin(b.node) * cos(u) + cos(b.node) * sin(u) * cos(b.i)), r * sin(u) * sin(b.i)];
};
export interface Seen {
	lon: number;
	lat: number;
	/** distance from the Earth */
	dist: number;
	/** the angle between the planet and the Sun, 0 … 180 */
	elong: number;
	/** the planet stands east of the Sun and shines in the evening */
	evening: boolean;
	/** longitude of the Sun (J2000) */
	sun: number;
}
const EARTH = bodyOf('earth');
/** The planet seen from the center of the Earth. */
export const seen = (id: string, ms: number): Seen => {
	const p = helio(bodyOf(id), ms);
	const e = helio(EARTH, ms);
	const v = p.map((c, i) => c - e[i]) as V3;
	const dist = Math.hypot(...v);
	const R = Math.hypot(...e);
	const lon = turn(Math.atan2(v[1], v[0]) / RAD);
	const sun = turn(Math.atan2(-e[1], -e[0]) / RAD);
	return { lon, lat: asin(v[2] / dist), dist, elong: acos(-(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / (dist * R)), evening: half(lon - sun) > 0, sun };
};
/** Speed among the stars along the ecliptic, °/сут; below zero the motion is retrograde. */
export const rate = (id: string, ms: number) => half(seen(id, ms + DAY_MS / 2).lon - seen(id, ms - DAY_MS / 2).lon);

export type EventKind = 'stop' | 'opposition' | 'conjunction' | 'inferior' | 'superior' | 'elongation';
export interface SkyEvent {
	kind: EventKind;
	ms: number;
	/** for a stop: the motion after it is retrograde */
	back?: boolean;
}
const root = (f: (ms: number) => number, a: number, b: number) => {
	const s = Math.sign(f(a));
	for (let i = 0; i < 30; i++) {
		const m = (a + b) / 2;
		if (Math.sign(f(m)) === s) a = m;
		else b = m;
	}
	return (a + b) / 2;
};
/** Stops, oppositions, conjunctions (by longitude) and the greatest elongations of an inner planet between two moments, in order. */
export const events = (id: string, from: number, to: number): SkyEvent[] => {
	const inner = bodyOf(id).a < 1;
	const out: SkyEvent[] = [];
	const v = (ms: number) => rate(id, ms);
	const dSun = (ms: number) => {
		const s = seen(id, ms);
		return half(s.lon - s.sun);
	};
	const dOpp = (ms: number) => half(dSun(ms) + 180);
	const dEl = (ms: number) => seen(id, ms + DAY_MS / 2).elong - seen(id, ms - DAY_MS / 2).elong;
	for (let a = from; a < to; a += 2 * DAY_MS) {
		const b = Math.min(to, a + 2 * DAY_MS);
		const cross = (f: (ms: number) => number) => f(a) * f(b) <= 0 && Math.abs(f(a)) < 90;
		if (cross(v)) out.push({ kind: 'stop', ms: root(v, a, b), back: v(b) < 0 });
		if (cross(dSun)) {
			const ms = root(dSun, a, b);
			out.push({ kind: inner ? (seen(id, ms).dist < 1 ? 'inferior' : 'superior') : 'conjunction', ms });
		}
		if (!inner && cross(dOpp)) out.push({ kind: 'opposition', ms: root(dOpp, a, b) });
		if (inner && cross(dEl) && dEl(a) > 0) {
			const ms = root(dEl, a, b);
			if (seen(id, ms).elong > 20) out.push({ kind: 'elongation', ms });
		}
	}
	return out.sort((x, y) => x.ms - y.ms);
};

/** The lit share of the disc and its angular diameter in ″ of a planet at the distance r from the Sun and d from the Earth, R from the Earth to the Sun. */
export const disc = (r: number, d: number, R: number, radiusKm: number) => {
	const phase = acos((r * r + d * d - R * R) / (2 * r * d));
	return { phase, lit: (1 + cos(phase)) / 2, size: (2 * radiusKm * 206265) / (d * 1.496e8) };
};

// ------------------------------------------------------------------------------------------------ daily motion of a star
/** Height at the upper culmination and the side of the horizon below it. */
export const upper = (lat: number, dec: number) => ({ h: 90 - Math.abs(lat - dec), side: Math.abs(lat - dec) < 0.05 ? 'zenith' : dec < lat ? 'south' : 'north' }) as { h: number; side: 'south' | 'north' | 'zenith' };
export const lower = (lat: number, dec: number) => Math.abs(lat + dec) - 90;
/** Hours above the horizon in one turn of the sky, 0 … 24. */
export const hoursUp = (lat: number, dec: number) => {
	const c = (-sin(lat) * sin(dec)) / (cos(lat) * cos(dec) || 1e-12);
	return c <= -1 ? 24 : c >= 1 ? 0 : (2 * acos(c)) / 15;
};

// ------------------------------------------------------------------------------------------------ the Sun and the zodiac
/** Longitude of the Sun, equinox of date. */
export const sunLon = (ms: number) => {
	const d = ms / DAY_MS + 2440587.5 - 2451545;
	const g = 357.529 + 0.98560028 * d;
	return turn(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g));
};
/**
 * The constellations of the ecliptic, the longitude (equinox of 2026) at which the Sun enters each: borders of the constellations (Roman 1987)
 * crossed with the ecliptic; the Sun enters on 20.01, 16.02, 12.03, 19.04, 14.05, 21.06, 21.07, 11.08, 17.09, 31.10, 23.11, 30.11, 18.12 of 2026.
 */
export const ZODIAC = [
	{ name: 'Козерог', from: 300.0 },
	{ name: 'Водолей', from: 327.9 },
	{ name: 'Рыбы', from: 352.0 },
	{ name: 'Овен', from: 29.0 },
	{ name: 'Телец', from: 53.8 },
	{ name: 'Близнецы', from: 90.5 },
	{ name: 'Рак', from: 118.4 },
	{ name: 'Лев', from: 138.4 },
	{ name: 'Дева', from: 174.2 },
	{ name: 'Весы', from: 218.2 },
	{ name: 'Скорпион', from: 241.4 },
	{ name: 'Змееносец', from: 248.0 },
	{ name: 'Стрелец', from: 266.6 },
];
/** The number in ZODIAC of the constellation at the longitude lon. */
export const zodiacAt = (lon: number) => {
	const n = ZODIAC.length;
	for (let i = 0; i < n; i++) if (turn(lon - ZODIAC[i].from) < turn(ZODIAC[(i + 1) % n].from - ZODIAC[i].from)) return i;
	return 0;
};

// ------------------------------------------------------------------------------------------------ a telescope
export const PUPIL = 7; // мм
export const AIR = 1; // ″, the blur of the air near the ground
export const lightGain = (D: number) => (D / PUPIL) ** 2;
/** Radius of the spot of a star, ″: D in мм, λ = 550 нм. */
export const spot = (D: number, ground: boolean) => {
	const t = spotRadius(D, 550);
	return ground ? Math.max(AIR, t) : t;
};
export const faintest = (D: number) => 2.1 + 5 * Math.log10(D);
export interface FieldStar {
	/** ″ from the middle of the field, x to the east, y to the north */
	x: number;
	y: number;
	m: number;
}
/** The stars (bright ones first) that are bright enough and stand apart from every brighter one by at least the radius of the spot. */
export const starsSeen = (stars: FieldStar[], D: number, ground: boolean) => {
	const r = spot(D, ground);
	const out: FieldStar[] = [];
	for (const s of stars) if (s.m <= faintest(D) && out.every((o) => Math.hypot(o.x - s.x, o.y - s.y) >= r)) out.push(s);
	return out;
};
