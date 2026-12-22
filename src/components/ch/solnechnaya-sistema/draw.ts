/**
 * Client helpers of the figures of «Солнечная система» (grade 11): the bodies, the orbits, labels. The shared ones are re-exported, not copied.
 */
import { mk, f1 } from '../radiosvyaz/ui';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { uid } from '../izluchenie-i-spektry/ui';
import { COLOR, type Body } from './bodies';
import { ellipse } from './orbits';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, rng, segment } from '../g7/kit';
export { press, poly } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid, wrap } from '../izluchenie-i-spektry/ui';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { part, place } from '../elementarnye-chasticy/draw';

type Anchor = 'start' | 'middle' | 'end';
/** A label; classes of SsStyles. */
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor }, s);
/** Moves a label. */
export const moveTo = (t: Element, x: number, y: number) => {
	t.setAttribute('x', f1(x));
	t.setAttribute('y', f1(y));
};

/** The Sun as a disc with a glow around (x, y). */
export const sun = (p: Element, x: number, y: number, r: number, glow = 1.7) => {
	const g = mk(p, 'g');
	mk(g, 'circle', { class: 'ss-glow', cx: f1(x), cy: f1(y), r: f1(r * glow) });
	mk(g, 'circle', { class: 'ss-sun', cx: f1(x), cy: f1(y), r: f1(r) });
	return g;
};

/** The outer and the inner edge of the main rings of Saturn in its mean radii (136 775 км and 74 490 км), their tilt to the viewer 27° at most. */
export const RINGS = { out: 136775 / 58232, in: 74490 / 58232, tilt: Math.sin((27 * Math.PI) / 180) };
const ringPath = (r: number, half?: 'front') => {
	const [a, b, k] = [RINGS.out * r, RINGS.in * r, RINGS.tilt];
	if (half) return `M${f1(-a)} 0A${f1(a)} ${f1(a * k)} 0 0 0 ${f1(a)} 0H${f1(b)}A${f1(b)} ${f1(b * k)} 0 0 1 ${f1(-b)} 0Z`;
	const whole = (q: number) => `M${f1(-q)} 0a${f1(q)} ${f1(q * k)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q * k)} 0 1 0 ${f1(-2 * q)} 0Z`;
	return whole(a) + whole(b);
};
/** A planet of the radius r around (0, 0) in the color of bodies.ts; from r = 9 px on with its bands or land. `edgeOn`: the rings seen along their plane. */
export const planet = (p: Element, id: keyof typeof COLOR, r: number, edgeOn = false) => {
	const g = mk(p, 'g', { style: `--c:${COLOR[id]}` });
	if (id === 'saturn' && !edgeOn) mk(g, 'path', { class: 'ss-ring', 'fill-rule': 'evenodd', d: ringPath(r) });
	mk(g, 'circle', { class: 'ss-body', r: f1(r) });
	if (r >= 9) {
		const clip = uid('ball');
		mk(mk(g, 'clipPath', { id: clip }), 'circle', { r: f1(r) });
		const inside = mk(g, 'g', { 'clip-path': `url(#${clip})` });
		const band = (y: number, w: number) => mk(inside, 'path', { class: 'ss-band', 'stroke-width': f1(w * r), d: `M${f1(-r)} ${f1(y * r)}Q0 ${f1((y + 0.07) * r)} ${f1(r)} ${f1(y * r)}` });
		if (id === 'jupiter') {
			band(-0.28, 0.17);
			band(0.16, 0.13);
			band(0.62, 0.06);
			mk(inside, 'ellipse', { class: 'ss-body', style: `--c:${COLOR.mars}`, cx: f1(0.34 * r), cy: f1(0.38 * r), rx: f1(0.17 * r), ry: f1(0.095 * r) });
		}
		if (id === 'saturn') band(0.3, 0.1);
		if (id === 'earth') {
			mk(inside, 'path', { class: 'ss-land', transform: `scale(${(r / 10).toFixed(3)})`, d: 'M-3 -8.6Q1 -9.6 4.6 -7.6L2.4 -5.2L0.2 -5.6L-1.8 -3.8L-4.4 -4.6ZM-3.6 -2.6Q-0.6 -3.8 1.8 -2.2L3.6 -0.2L2 1.2L1.8 4.4L-0.2 6.6L-1.6 2.6L-4.4 0.8ZM5.8 -5.4L9.6 -3.4L8.6 -0.4L6.4 -1.8ZM6.6 3.2L9 3L8 5.6L6.2 5.2Z' });
		}
	}
	if (id === 'saturn') mk(g, 'path', edgeOn ? { class: 'ss-ring is-edge', d: `M${f1(-RINGS.out * r)} 0H${f1(RINGS.out * r)}` } : { class: 'ss-ring', d: ringPath(r, 'front') });
	return g;
};

/** The orbit of a body seen from above, S px per а.е., the Sun at (x, y). */
export const orbit = (p: Element, b: Body, x: number, y: number, S: number, cls = '') => {
	const o = ellipse(b);
	return mk(p, 'ellipse', { class: `ss-orbit ${cls}`, style: `--c:${b.color}`, rx: f1(o.rx * S), ry: f1(o.ry * S), transform: `translate(${f1(x + o.cx * S)} ${f1(y - o.cy * S)}) rotate(${f1(-o.turn)})` });
};

/** An arrow: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, color?: string, h = 8, w = 4) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const s = mk(g, 'path', { class: 'ss-ar' });
	const t = mk(g, 'path', { class: 'ss-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
