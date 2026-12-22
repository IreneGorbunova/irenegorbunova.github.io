/**
 * Client helpers of the figures of «Звёздное небо. Телескопы» (grade 11): labels, bodies, stars, arrows, dates, the sphere seen from outside.
 * The shared ones are re-exported, not copied.
 */
import { mk, f1 } from '../radiosvyaz/ui';
import { setArrow, poly } from '../mehanicheskie-kolebaniya/mk';
import { uid } from '../izluchenie-i-spektry/ui';
import { starR } from '../zvezdy-i-galaktiki/sky';
import { COLOR } from '../solnechnaya-sistema/bodies';
import { RAD } from './sky';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, rng, segment } from '../g7/kit';
export { press, poly } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid, wrap } from '../izluchenie-i-spektry/ui';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { part, place } from '../elementarnye-chasticy/draw';
export { starR, COLOR };

type Anchor = 'start' | 'middle' | 'end';
/** A label; classes of ZnStyles. */
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor }, s);
export const line = (p: Element, d: string, cls = 'zn-line') => mk(p, 'path', { class: cls, d });

/** The Sun as a disc with a glow around (x, y). */
export const sun = (p: Element, x: number, y: number, r: number, glow = 1.7) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)})` });
	mk(g, 'circle', { class: 'zn-glow', r: f1(r * glow) });
	mk(g, 'circle', { class: 'zn-sun', r: f1(r) });
	return g;
};
/** A planet or the Moon around (0, 0); with `sun` (rad, y down) its half away from the Sun is dark. */
export const body = (p: Element, id: keyof typeof COLOR, r: number, sun?: number) => {
	const g = mk(p, 'g', { style: `--c:${COLOR[id]}` });
	mk(g, 'circle', { class: 'zn-body', r: f1(r) });
	const night = mk(g, 'path', { class: 'zn-night', d: `M0 ${f1(-r)}A${f1(r)} ${f1(r)} 0 0 0 0 ${f1(r)}Z` });
	/** direction to the Sun, rad, y down */
	const light = (a: number) => night.setAttribute('transform', `rotate(${f1(a / RAD)})`);
	if (sun === undefined) night.remove();
	else light(sun);
	return Object.assign(g, { light });
};
/** Stars as one path: dots of the size starR(V)·k. */
export const starPath = (list: [number, number, number][], k = 1) =>
	list.map(([x, y, V]) => {
		const r = starR(V) * k;
		return `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0Z`;
	}).join('');

/** An arrow: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, color?: string, h = 8, w = 4) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const s = mk(g, 'path', { class: 'zn-ar' });
	const t = mk(g, 'path', { class: 'zn-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
/** The disc of a planet of radius r with the phase angle `phase` (degrees, 0 full), the Sun on the right (side 1) or on the left (−1). */
export const phaseDisc = (p: Element, x: number, y: number, r: number, phase: number, side: 1 | -1, color: string) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)}) scale(${side} 1)`, style: `--c:${color}` });
	mk(g, 'circle', { class: 'zn-unlit', r: r.toFixed(2) });
	const k = Math.cos(phase * RAD); // half axis of the terminator, below zero a crescent
	mk(g, 'path', { class: 'zn-body', d: `M0 ${(-r).toFixed(2)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 0 ${r.toFixed(2)}A${Math.abs(k * r).toFixed(2)} ${r.toFixed(2)} 0 0 ${k > 0 ? 1 : 0} 0 ${(-r).toFixed(2)}Z` });
	return g;
};

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const dayRu = (ms: number) => {
	const d = new Date(ms);
	return `${d.getUTCDate()}\u00a0${MONTHS[d.getUTCMonth()]}`;
};
export const dateRu = (ms: number) => `${dayRu(ms)} ${new Date(ms).getUTCFullYear()}\u00a0г.`;

// ------------------------------------------------------------------------------------------------ the sphere from outside
/** Horizon frame of the observer: x to the east, y to the north, z to the zenith. */
export type P3 = [number, number, number];
/** The star of declination dec at the hour angle t, seen at the latitude lat; degrees. */
export const onSphere = (lat: number, dec: number, t: number): P3 => {
	const [sf, cf, sd, cd, st, ct] = [Math.sin(lat * RAD), Math.cos(lat * RAD), Math.sin(dec * RAD), Math.cos(dec * RAD), Math.sin(t * RAD), Math.cos(t * RAD)];
	return [-cd * st, cf * sd - sf * cd * ct, sf * sd + cf * cd * ct];
};
/**
 * Parallel projection of the unit sphere around (cx, cy), radius R px, seen from the azimuth az (from the north through the east) and the height el:
 * the default is from the east and a little from the north, so the north lies to the right, stars rise on the near side and no daily circle is seen edge-on.
 */
export const outside = (cx: number, cy: number, R: number, az = 70, el = 22) => {
	const c: P3 = [Math.sin(az * RAD) * Math.cos(el * RAD), Math.cos(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD)];
	const n = Math.hypot(c[0], c[1]);
	const r: P3 = [-c[1] / n, c[0] / n, 0];
	const u: P3 = [c[1] * r[2] - c[2] * r[1], c[2] * r[0] - c[0] * r[2], c[0] * r[1] - c[1] * r[0]];
	const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
	return (p: P3) => ({ x: cx + R * dot(p, r), y: cy - R * dot(p, u), front: dot(p, c) >= 0 });
};
export type View = ReturnType<typeof outside>;
/** A circle on the sphere given by points, cut into the parts above and below the horizon. */
export const split = (view: View, at: (t: number) => P3, step = 3) => {
	const out = { up: '', down: '' };
	let was = '';
	for (let t = 0; t <= 360; t += step) {
		const p = at(t);
		const { x, y } = view(p);
		const now = p[2] >= -1e-9 ? 'up' : 'down';
		if (now !== was) {
			// close the gap at the horizon: both parts share this point
			if (was) out[was as 'up' | 'down'] += `L${f1(x)} ${f1(y)}`;
			out[now] += `M${f1(x)} ${f1(y)}`;
			was = now;
		} else out[now] += `L${f1(x)} ${f1(y)}`;
	}
	return out;
};
/** The great circle arc between two points of the sphere. */
export const greatArc = (view: View, a: P3, b: P3, n = 24) => {
	const d = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
	if (d < 1e-3) return '';
	return poly(Array.from({ length: n + 1 }, (_, i) => {
		const [s, t] = [Math.sin(d * (1 - i / n)) / Math.sin(d), Math.sin((d * i) / n) / Math.sin(d)];
		const q = view([s * a[0] + t * b[0], s * a[1] + t * b[1], s * a[2] + t * b[2]]);
		return [q.x, q.y] as [number, number];
	}));
};
/** A radial shade that makes a circle look like a ball; returns the fill. */
export const ballShade = (svg: Element, color: string) => {
	const id = uid('sphere');
	const g = mk(svg, 'radialGradient', { id, cx: 0.38, cy: 0.32, r: 0.75 });
	mk(g, 'stop', { offset: 0, 'stop-color': color, 'stop-opacity': 0.04 });
	mk(g, 'stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0.2 });
	return `url(#${id})`;
};
