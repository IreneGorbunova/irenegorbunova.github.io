/**
 * The celestial sphere of SpherePicture and SphereLab, seen from outside: the ball, the plane of the horizon with the observer in the middle, the
 * axis of the world, the celestial equator, the daily circles of stars. What is under the horizon is dashed.
 */
import { frontFigure } from '@components/people/front';
import { DEG } from '@components/people/core';
import { ballShade, f1, greatArc, label, line, mk, onSphere, outside, split, type P3, type View } from './draw';

/** Height of the figure in the middle, px; not to scale, a sphere of any radius may be drawn. */
const MAN = 25;

export interface Sphere {
	view: View;
	/** the layer over the plane of the horizon */
	top: SVGGElement;
	/** the layer under it */
	under: SVGGElement;
	/** a daily circle of the declination dec */
	circle: (dec: number, cls: string) => void;
	at: (dec: number, t: number) => P3;
}
/** Draws the sphere for the latitude lat into the empty svg; the labels of the cardinal points, the rest is up to the caller. */
export const sphere = (svg: SVGSVGElement, cx: number, cy: number, R: number, lat: number): Sphere => {
	const view = outside(cx, cy, R);
	const under = mk(svg, 'g');
	const mid = mk(svg, 'g');
	const top = mk(svg, 'g');
	mk(under, 'circle', { cx: f1(cx), cy: f1(cy), r: f1(R), fill: ballShade(svg, 'var(--ig-vx)'), class: 'sph-ball' });
	const [N, S]: P3[] = [onSphere(lat, 90, 0), onSphere(lat, -90, 0)];
	const c = view([0, 0, 0]);
	const out = (p: P3, k: number) => view(p.map((v) => v * k) as P3);
	// the axis: from beyond one pole to beyond the other, the lower half behind the plane of the horizon
	const [a, b] = [out(S, 1.1), out(N, 1.13)];
	line(under, `M${f1(a.x)} ${f1(a.y)}L${f1(c.x)} ${f1(c.y)}`, 'zn-pole zn-dash');
	// the plane of the horizon
	const rim = Array.from({ length: 73 }, (_, i) => {
		const q = view([Math.sin((i * 5 * Math.PI) / 180), Math.cos((i * 5 * Math.PI) / 180), 0]);
		return `${i ? 'L' : 'M'}${f1(q.x)} ${f1(q.y)}`;
	}).join('');
	mk(mid, 'path', { class: 'sph-plane', d: rim });
	const names: [string, P3, number][] = [['С', [0, 1, 0], 1], ['Ю', [0, -1, 0], 1], ['В', [1, 0, 0], 1], ['З', [-1, 0, 0], 1]];
	line(mid, names.slice(0, 2).map(([, p], i) => { const q = view(p); return `${i ? 'L' : 'M'}${f1(q.x)} ${f1(q.y)}`; }).join('') + names.slice(2).map(([, p], i) => { const q = view(p); return `${i ? 'L' : 'M'}${f1(q.x)} ${f1(q.y)}`; }).join(''), 'zn-thin');
	for (const [s, p] of names) {
		const q = view([p[0] * 0.87, p[1] * 0.87, 0]);
		label(mid, s, q.x, q.y + (p[0] ? (p[0] > 0 ? 2 : 8) : 4), 't-strong');
	}
	line(top, `M${f1(c.x)} ${f1(c.y)}L${f1(b.x)} ${f1(b.y)}`, 'zn-pole');
	const man = mk(top, 'g');
	frontFigure(man, { s: MAN / 172, H: 172, shirt: 'hm-red' })({ foot: c, arms: [[100 * DEG, 8 * DEG], [80 * DEG, 8 * DEG]] });
	for (const [p, r] of [[N, 3.6], [S, 3]] as const) {
		const q = view(p);
		mk(p[2] >= -1e-6 ? top : under, 'circle', { class: 'sph-poledot', cx: f1(q.x), cy: f1(q.y), r });
	}
	const circle = (dec: number, cls: string) => {
		const d = split(view, (t) => onSphere(lat, dec, t));
		if (d.down) mk(under, 'path', { class: `${cls} zn-dash`, d: d.down });
		if (d.up) mk(top, 'path', { class: cls, d: d.up });
	};
	circle(0, 'zn-eq');
	return { view, top, under, circle, at: (dec, t) => onSphere(lat, dec, t) };
};
/** The arc of the meridian between two of its points given by the height above the south point of the horizon, 0 … 180° (the north point). */
export const meridian = (view: View, a: number, b: number) => {
	const p = (h: number): P3 => [0, -Math.cos((h * Math.PI) / 180), Math.sin((h * Math.PI) / 180)];
	const m = (a + b) / 2;
	return greatArc(view, p(a), p(m)) + greatArc(view, p(m), p(b)).replace(/^M[^L]*/, '');
};
