/**
 * The Earth on its orbit seen at a slant: a parallel projection from the height `el` (degrees) over the plane of the orbit. Ecliptic frame: x to the right, y
 * away from the reader, z to the north; everything goes counterclockwise seen from the north. The axis leans by the tilt ε to the right, n = (sin ε, 0, cos ε),
 * and never changes its direction. With the ecliptic longitude λ of the Sun the direction from the Earth to the Sun is (sin λ, −cos λ, 0), so n·s = sin ε sin λ =
 * sin δ: on 21 June (λ = 90°) the Earth stands on the left with its northern end toward the Sun, on 21 December on the right.
 * Points on the screen: [X, Y] with Y up; the Earth is a unit sphere around its middle.
 */
import { DEG, type SunAt } from './sun';

type V3 = [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
	const l = Math.hypot(...a) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: V3, p: number, b: V3, q: number): V3 => [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];

export const toSun = (lon: number): V3 => [Math.sin(lon * DEG), -Math.cos(lon * DEG), 0];
export const axisOf = (tilt: number): V3 => [Math.sin(tilt * DEG), 0, Math.cos(tilt * DEG)];

export const viewOf = (el: number) => {
	const [s, c] = [Math.sin(el * DEG), Math.cos(el * DEG)];
	const eye: V3 = [0, -c, s];
	const flat = (p: V3): [number, number] => [p[0], p[1] * s + p[2] * c];
	/** The Earth on its orbit, the Sun in [0, 0], 1 а.е. = 1. */
	const orbit = (q: SunAt) => flat(mix(toSun(q.lon), -q.r, [0, 0, 0], 0));
	return { eye, flat, orbit };
};
export type Slant = ReturnType<typeof viewOf>;

/** The outline of the visible lit part of the sphere and the visible end of the axis. */
export const seenEarth = (v: Slant, lon: number, tilt: number, n = 24) => {
	const s = toSun(lon);
	// u: where the terminator meets the limb; w: the middle of the visible half of the terminator; m: the middle of the lit half of the limb
	const u = unit(cross(s, v.eye));
	let w = cross(u, s);
	if (dot(w, v.eye) < 0) w = mix(w, -1, w, 0);
	let m = cross(u, v.eye);
	if (dot(m, s) < 0) m = mix(m, -1, m, 0);
	const lit: [number, number][] = [];
	for (let i = 0; i <= n; i++) lit.push(v.flat(mix(u, Math.cos((Math.PI * i) / n), w, Math.sin((Math.PI * i) / n))));
	for (let i = 0; i <= n; i++) lit.push(v.flat(mix(u, -Math.cos((Math.PI * i) / n), m, Math.sin((Math.PI * i) / n))));
	return { lit, north: v.flat(axisOf(tilt)) };
};
/** The visible part of a parallel, cut into its lit and dark runs. */
export const ringOf = (v: Slant, lon: number, tilt: number, lat: number, step = 3) => {
	const [n, s] = [axisOf(tilt), toSun(lon)];
	const e1 = unit(cross([0, 1, 0], n));
	const e2 = cross(n, e1);
	const out: { lit: [number, number][][]; dark: [number, number][][] } = { lit: [], dark: [] };
	let was = '';
	let last: [number, number] | null = null;
	for (let t = 0; t <= 360; t += step) {
		const p = mix(n, Math.sin(lat * DEG), mix(e1, Math.cos(t * DEG), e2, Math.sin(t * DEG)), Math.cos(lat * DEG));
		const now = dot(p, v.eye) < 0 ? '' : dot(p, s) > 0 ? 'lit' : 'dark';
		const at = v.flat(p);
		if (now) {
			if (now !== was) out[now as 'lit'].push(was && last ? [last, at] : [at]);
			else out[now as 'lit'].at(-1)!.push(at);
		}
		was = now;
		last = at;
	}
	return out;
};
