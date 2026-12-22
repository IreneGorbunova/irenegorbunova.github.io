/**
 * Motion by the laws of Kepler, without DOM. Time t in years of 365,25 сут from J2000 (1 Jan 2000, 12:00), distances in а.е., angles of the ecliptic
 * from the vernal equinox. M = 2π(t − t_п)/T, M = E − e·sin E, r = a(1 − e·cos E); the speed υ² = GM☉(2/r − 1/a) with GM☉ = 4π² а.е.³/год².
 * Positions are those of today within a fraction of a degree for the planets (constant elements). In the pictures from above the orbits lie in the
 * plane of the Earth's orbit; the tilt (at most 7° for a planet, 17° for Pluto, 18° for Halley) is left out.
 */
import { AU, YEAR, type Body } from './bodies';

const TAU = 2 * Math.PI;
const RAD = Math.PI / 180;
type P = { x: number; y: number };

/** The eccentric anomaly E of the mean anomaly M (rad). */
export const kepler = (M: number, e: number) => {
	const m = ((M % TAU) + TAU) % TAU;
	let E = e > 0.8 ? Math.PI : m;
	for (let i = 0; i < 40; i++) {
		const d = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
		E -= d;
		if (Math.abs(d) < 1e-12) break;
	}
	return E;
};
/** The point of the ellipse with the Sun at (0, 0) and the perihelion on +x: the true anomaly nu, the distance r. */
export const onEllipse = (a: number, e: number, M: number) => {
	const E = kepler(M, e);
	return { r: a * (1 - e * Math.cos(E)), nu: 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)) };
};
const mean = (b: Body, t: number) => (b.L0 - b.w) * RAD + (TAU * t) / b.T;
/** The body at the time t seen from above (north of the ecliptic): x to the vernal equinox, y 90° counterclockwise. */
export const orbitPos = (b: Body, t: number) => {
	const { r, nu } = onEllipse(b.a, b.e, mean(b, t));
	const l = b.w * RAD + (b.retro ? -nu : nu);
	return { x: r * Math.cos(l), y: r * Math.sin(l), r, nu };
};
/** The time of the first turn at which the eccentric anomaly has the value E (rad). */
export const timeAtAngle = (b: Body, E: number) => ((E - b.e * Math.sin(E) - (b.L0 - b.w) * RAD) * b.T) / TAU;
/** Speed on the orbit at the distance r, км/с. */
export const orbitSpeed = (b: Pick<Body, 'a'>, r: number) => (TAU * Math.sqrt(2 / r - 1 / b.a) * AU) / YEAR / 1000;
export const perihelion = (b: Body) => b.a * (1 - b.e);
export const aphelion = (b: Body) => b.a * (1 + b.e);

/** The ellipse as an SVG shape: center, half axes, the direction of the perihelion (degrees, counterclockwise). */
export const ellipse = (b: Body) => ({ cx: -b.a * b.e * Math.cos(b.w * RAD), cy: -b.a * b.e * Math.sin(b.w * RAD), rx: b.a, ry: b.a * Math.sqrt(1 - b.e ** 2), turn: b.w });
/** The points of the orbit between two times, for the edge of a sector. */
export const arc = (b: Body, t1: number, t2: number, n = 60): P[] => Array.from({ length: n + 1 }, (_, i) => orbitPos(b, t1 + ((t2 - t1) * i) / n));
/** Area of the sector Sun — arc, measured on the picture as a polygon, а.е.². */
export const sectorArea = (b: Body, t1: number, t2: number) => {
	const p = arc(b, t1, t2, 400);
	let s = 0;
	for (let i = 1; i < p.length; i++) s += (p[i - 1].x * p[i].y - p[i].x * p[i - 1].y) / 2;
	return Math.abs(s);
};

const space = (b: Body, t: number) => {
	const { r, nu } = onEllipse(b.a, b.e, mean(b, t));
	const [u, i, o] = [(b.w - b.node) * RAD + nu, b.i * RAD, b.node * RAD];
	return [r * (Math.cos(o) * Math.cos(u) - Math.sin(o) * Math.sin(u) * Math.cos(i)), r * (Math.sin(o) * Math.cos(u) + Math.cos(o) * Math.sin(u) * Math.cos(i)), r * Math.sin(u) * Math.sin(i)];
};
/** Where a planet stands among the stars seen from the Earth: ecliptic longitude and latitude, degrees. */
export const seenFrom = (earth: Body, b: Body, t: number) => {
	const [p, q] = [space(b, t), space(earth, t)];
	const [x, y, z] = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
	return { lon: ((Math.atan2(y, x) / RAD) + 360) % 360, lat: Math.atan2(z, Math.hypot(x, y)) / RAD };
};

const J2000 = Date.UTC(2000, 0, 1, 12);
export const yearsAt = (ms: number) => (ms - J2000) / (YEAR * 1000);
export const dateAt = (t: number) => new Date(J2000 + t * YEAR * 1000);
