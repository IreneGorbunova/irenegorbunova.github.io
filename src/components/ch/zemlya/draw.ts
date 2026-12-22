/**
 * Client helpers of the figures of «Земля — планета» (grade 11): labels, arrows, wedges of angles and the one drawing of the Earth in section along the
 * meridian at noon (section.ts), which NoonPicture, CirclesPicture and the view «Полдень» of SeasonsLab share. The common helpers are re-exported, not copied.
 */
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { f1, mk } from '../radiosvyaz/ui';
import { at, equatorDir, noonAt, northDir, parallel, TO_SUN, type Noon } from './section';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, ease, rng } from '../g7/kit';
import { fmtInt as spaced } from '../g7/kit';
export { poly, vecArrows } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid } from '../izluchenie-i-spektry/ui';

/** 250000 → «250 000», but 5000 → «5000», as the text of the chapter writes them. */
export const fmtInt = (v: number) => (Math.abs(v) < 9999.5 ? spaced(v).replace(/\s/g, '') : spaced(v));

export const RAD = Math.PI / 180;
type Anchor = 'start' | 'middle' | 'end';
/** A label; classes of EaStyles. */
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor }, s);
export const line = (p: Element, d: string, cls = 'ea-line') => mk(p, 'path', { class: cls, d });
/** An arrow in the color given: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, color?: string, h = 8, w = 4) => {
	const g = mk(p, 'g', color ? { style: `--a:${color}` } : {});
	const [s, t] = [mk(g, 'path', { class: 'ea-ar' }), mk(g, 'path', { class: 'ea-ah' })];
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
/** The Sun as a disc with a glow around (x, y). */
export const sunDisc = (p: Element, x: number, y: number, r: number, glow = 1.7) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)})` });
	mk(g, 'circle', { class: 'ea-glow', r: f1(r * glow) });
	mk(g, 'circle', { class: 'ea-sun', r: f1(r) });
	return g;
};
/** A sector around (x, y) from the angle a to b (degrees, counterclockwise from the axis x, y up); without `sides` only its arc. */
export const wedge = (x: number, y: number, r: number, a: number, b: number, sides = true) => {
	const [p, q] = [at(a, r), at(b, r)];
	const arc = `${f1(x + p[0])} ${f1(y - p[1])}A${f1(r)} ${f1(r)} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${f1(x + q[0])} ${f1(y - q[1])}`;
	return sides ? `M${f1(x)} ${f1(y)}L${arc}Z` : `M${arc}`;
};
/** Parallel rays from x0 to the left half of the disc (cx, cy, r), n of them, each with a head at the distance `head` from its start. */
export const raysTo = (p: Element, x0: number, cx: number, cy: number, r: number, n: number, head = 22) => {
	const [d, h]: [string[], string[]] = [[], []];
	for (let i = 0; i < n; i++) {
		const y = r * 0.94 * (1 - (2 * i) / (n - 1));
		d.push(`M${f1(x0)} ${f1(cy - y)}H${f1(cx - Math.sqrt(r * r - y * y))}`);
		h.push(`M${f1(x0 + head)} ${f1(cy - y)}l-7 -3v6z`);
	}
	mk(p, 'path', { class: 'ea-ray', d: d.join('') });
	mk(p, 'path', { class: 'ea-rayhead', d: h.join('') });
};

export interface SectionLook {
	/** left end of the rays */
	x0: number;
	/** number of the pale rays */
	rays?: number;
	/** the angles with letters */
	angles?: ('phi' | 'dec' | 'h' | 'z')[];
	/** half the length of the horizon, height of the gnomon, px */
	horizon?: number;
	gnomon?: number;
}
/**
 * The Earth in section, its middle at (cx, cy), radius r; the returned `set(lat, dec)` puts the axis, the equator, the observer with his vertical, horizon,
 * gnomon and shadow, the ray to him and the angles, and returns the noon. A southern latitude has the letter −φ at its angle.
 */
export const earthSection = (p: Element, cx: number, cy: number, r: number, look: SectionLook) => {
	const { x0, rays = 7, angles = [], horizon = 62, gnomon = 20 } = look;
	const P = (deg: number, R: number, ox = cx, oy = cy) => {
		const [x, y] = at(deg, R);
		return [ox + x, oy - y];
	};
	const xy = (q: number[]) => `${f1(q[0])} ${f1(q[1])}`;
	raysTo(p, x0, cx, cy, r, rays);
	mk(p, 'circle', { class: 'ea-earth', cx: f1(cx), cy: f1(cy), r: f1(r) });
	mk(p, 'path', { class: 'ea-night', d: `M${f1(cx)} ${f1(cy - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx)} ${f1(cy + r)}Z` });
	const eq = line(p, '', 'ea-eq');
	const axis = line(p, '', 'ea-axis');
	const w = { phi: line(p, '', 'ea-w-phi'), dec: line(p, '', 'ea-w-dec'), h: line(p, '', 'ea-w-h'), z: line(p, '', 'ea-w-z') };
	const inner = line(p, '', 'ea-vert ea-dash');
	const toSun = line(p, '', 'ea-ray ea-ray--main ea-dash');
	const outer = line(p, '', 'ea-vert');
	const main = line(p, '', 'ea-ray ea-ray--main');
	const mainHead = line(p, '', 'ea-rayhead');
	const hor = line(p, '', 'ea-hor');
	const shadow = line(p, '', 'ea-shadow');
	const stick = line(p, '', 'ea-gnomon');
	const t = {
		phi: label(p, 'φ', 0, 0, 't-i t-phi t-halo'),
		dec: label(p, 'δ', 0, 0, 't-i t-dec t-halo'),
		h: label(p, 'h', 0, 0, 't-i t-h t-halo'),
		z: label(p, '', 0, 0, 't-h t-halo'),
	};
	t.z.innerHTML = '90°\u00a0−\u00a0<tspan class="t-i">h</tspan>';
	const N = label(p, 'С', 0, 0, 't-b t-halo');
	const S = label(p, 'Ю', 0, 0, 't-b t-halo');
	const letter = (k: keyof typeof t, on: boolean, deg: number, R: number, ox = cx, oy = cy, anchor: Anchor = 'middle') => {
		t[k].style.display = on ? '' : 'none';
		const [x, y] = P(deg, R, ox, oy);
		for (const [a, v] of [['x', f1(x)], ['y', f1(y + 5)], ['text-anchor', anchor]]) t[k].setAttribute(a, v);
	};
	const has = (k: keyof typeof t) => angles.includes(k);
	return (lat: number, dec: number): Noon => {
		const n = noonAt(lat, dec);
		const [eqA, noA] = [equatorDir(dec), northDir(dec)];
		// from a pole every way leads to the other one
		N.textContent = lat > 89.9 ? 'Ю' : 'С';
		S.textContent = lat < -89.9 ? 'С' : 'Ю';
		eq.setAttribute('d', `M${xy(P(eqA, r + 12))}L${xy(P(eqA + 180, r + 12))}`);
		axis.setAttribute('d', `M${xy(P(noA, r + 20))}L${xy(P(noA + 180, r + 14))}`);
		const O = P(n.up, r);
		const day = n.h > 0;
		outer.setAttribute('d', `M${xy(O)}L${xy(P(n.up, r + gnomon * 2.3))}`);
		inner.setAttribute('d', has('phi') ? `M${f1(cx)} ${f1(cy)}L${xy(O)}` : '');
		toSun.setAttribute('d', has('dec') ? `M${f1(cx - r)} ${f1(cy)}H${f1(cx)}` : '');
		hor.setAttribute('d', `M${xy(P(n.north, horizon, O[0], O[1]))}L${xy(P(n.north + 180, horizon, O[0], O[1]))}`);
		stick.setAttribute('d', `M${xy(O)}L${xy(P(n.up, gnomon, O[0], O[1]))}`);
		const len = n.shadow ? Math.min(horizon, gnomon * Math.abs(Math.tan(n.z * RAD))) : 0;
		shadow.setAttribute('d', len ? `M${xy(O)}L${xy(P(n.shadow > 0 ? n.north : n.north + 180, len, O[0], O[1]))}` : '');
		main.setAttribute('d', day ? `M${f1(x0)} ${f1(O[1])}H${f1(O[0])}` : '');
		mainHead.setAttribute('d', day ? `M${f1(x0 + 26)} ${f1(O[1])}l-10 -4.5v9z` : '');
		for (const [e, a] of [[N, n.north], [S, n.north + 180]] as const) {
			const [x, y] = P(a, horizon + 11, O[0], O[1]);
			e.setAttribute('x', f1(x));
			e.setAttribute('y', f1(y + 4.5));
		}
		// the angles at the center and at the observer
		const [rp, rd] = [r * 0.46, r * 0.68];
		w.phi.setAttribute('d', has('phi') && Math.abs(lat) > 0.5 ? wedge(cx, cy, rp, eqA, n.up) : '');
		w.dec.setAttribute('d', has('dec') && Math.abs(dec) > 0.5 ? wedge(cx, cy, rd, eqA, TO_SUN) : '');
		// φ stands in the part of its angle that δ does not cover
		const from = (eqA - TO_SUN) * (n.up - TO_SUN) > 0 ? eqA : TO_SUN;
		letter('phi', has('phi') && Math.abs(n.up - from) > 12, (from + n.up) / 2, rp + 12);
		t.phi.textContent = lat < 0 ? '−φ' : 'φ';
		letter('dec', has('dec') && Math.abs(dec) > 7, (eqA + TO_SUN) / 2, rd + 11);
		w.h.setAttribute('d', has('h') && n.h > 0.5 ? wedge(O[0], O[1], 30, n.sunSide, TO_SUN) : '');
		w.z.setAttribute('d', has('z') && Math.abs(n.z) > 0.5 ? wedge(O[0], O[1], 38, n.up, TO_SUN, false) : '');
		letter('h', has('h') && n.h > 0.5, (n.sunSide + TO_SUN) / 2, 43, O[0], O[1]);
		letter('z', has('z') && Math.abs(n.z) > 12, (n.up + TO_SUN) / 2, 44, O[0], O[1], 'end');
		return n;
	};
};
/** The parallel of a latitude in the section: a chord, its night part dashed. */
export const parallelPath = (cx: number, cy: number, r: number, lat: number, dec: number) => {
	const q = parallel(lat, dec);
	const s = (a: [number, number]) => `${f1(cx + r * a[0])} ${f1(cy - r * a[1])}`;
	return { lit: q.lit > 0 ? `M${s(q.noon)}L${s(q.edge)}` : '', dark: q.lit < 1 ? `M${s(q.edge)}L${s(q.night)}` : '', noon: q.noon, night: q.night };
};
