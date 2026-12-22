/**
 * Client helpers of the figures of «Галактики и Вселенная» (grade 11): labels, arrows, galaxies, the black hole, a line that is moved over a graph.
 * The shared ones are re-exported, not copied.
 */
import { clamp, rng, svgPoint } from '../g7/kit';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { mk, f1 } from '../radiosvyaz/ui';
import { uid } from '../izluchenie-i-spektry/ui';
import type { Dot, Tone } from './galaxy';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtInt, fmtTrim, svgPoint, ease, clamp, rng, segment } from '../g7/kit';
export { press, poly } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid, wrap, wave } from '../izluchenie-i-spektry/ui';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { vecArrows } from '../elektromagnitnaya-indukciya/emi';

type Anchor = 'start' | 'middle' | 'end';
/** A label; the text may hold <tspan>; classes of GxStyles. */
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => {
	const t = mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor });
	t.innerHTML = s;
	return t;
};
/** A letter with an index for label(). */
export const sym = (s: string, sub = '') => `<tspan class="t-i">${s}</tspan>${sub ? `<tspan class="t-sub" dy="4">${sub}</tspan>` : ''}`;
export const moveTo = (t: Element, x: number, y: number) => {
	t.setAttribute('x', f1(x));
	t.setAttribute('y', f1(y));
};
/** Moves a group to (x, y), turned by `deg`, scaled by k. */
export const place = (g: Element, x: number, y: number, deg = 0, k = 1) =>
	g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})${deg ? ` rotate(${f1(deg)})` : ''}${k === 1 ? '' : ` scale(${k.toFixed(4)})`}`);
/** 0 before a, 1 after b, smooth between. */
export const part = (t: number, a: number, b: number) => {
	const u = clamp((t - a) / (b - a));
	return u * u * (3 - 2 * u);
};

/** Points as one path: round dots of the diameter `d`. */
export const specks = (pts: [number, number][]) => pts.map(([x, y]) => `M${f1(x)} ${f1(y)}h0`).join('');
/** Far stars over a box, always the same for one seed. */
export const dust = (p: Element, x: number, y: number, w: number, h: number, n: number, seed = 5) => {
	const r = rng(seed);
	const g = mk(p, 'g');
	for (const [d, o, k] of [[0.9, 0.45, 0.6], [1.4, 0.65, 0.3], [2, 0.8, 0.1]]) mk(g, 'path', { class: 'gx-dust', 'stroke-width': d, opacity: o, d: specks(Array.from({ length: Math.round(n * k) }, () => [x + w * r(), y + h * r()])) });
	return g;
};

/** A soft round glow of a color, for the radius r around (0, 0). */
export const glow = (p: Element, r: number, color: string, top = 0.9) => {
	const id = uid('glow');
	const g = mk(p, 'radialGradient', { id });
	for (const [o, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]]) mk(g, 'stop', { offset: o, 'stop-opacity': (a * top).toFixed(2), style: `stop-color:${color}` });
	return mk(p, 'circle', { r: f1(r), fill: `url(#${id})` });
};
/**
 * A galaxy of dots, radius R px, around (0, 0) of the returned group: one path for each color and size. `core` is the glow of its center in radii,
 * `fine` scales the dots.
 */
export const galaxy = (p: Element, dots: Dot[], R: number, core = 0.24, fine = 1) => {
	const g = mk(p, 'g');
	if (dots.some((d) => d.tone === 'young')) glow(g, 1.05 * R, 'var(--gx-young)', 0.2);
	if (core) glow(g, core * R, 'var(--gx-old)');
	const base = Math.max(0.6, Math.min(1.8, 0.5 + R / 85)) * fine;
	for (const tone of ['old', 'young', 'gas'] as Tone[])
		for (const size of [0, 1, 2]) {
			const own = dots.filter((d) => d.tone === tone && d.size === size);
			if (own.length) mk(g, 'path', { class: `gx-dots is-${tone}`, 'stroke-width': (base * [0.75, 1.1, 1.8][size]).toFixed(2), opacity: [0.65, 0.9, 1][size], d: specks(own.map((d) => [d.x * R, d.y * R])) });
		}
	return g;
};

/** An arrow: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, stroke?: string, h = 9, w = 4.6) => {
	const g = mk(p, 'g', stroke ? { style: `--a:${stroke}` } : {});
	const s = mk(g, 'path', { class: 'gx-ar' });
	const t = mk(g, 'path', { class: 'gx-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};
/** A black hole: a black disk with a thin bright ring, as in «Звёзды». */
export const hole = (p: Element, r: number) => mk(p, 'circle', { class: 'gx-hole', r: f1(r), 'stroke-width': f1(Math.max(1, r * 0.13)) });
/** A scale bar with its middle at (x, y). */
export const bar = (p: Element, x: number, y: number, len: number, s: string) => {
	mk(p, 'path', { class: 'gx-line', d: `M${f1(x - len / 2)} ${f1(y - 4)}v8m0 -4h${f1(len)}m0 -4v8` });
	return label(p, s, x, y + 18, 't-small');
};

export interface Axes {
	x: (v: number) => number;
	y: (v: number) => number;
}
/** The frame of a graph with its grid and the numbers: ticks as [value, text]. */
export const axes = (p: Element, box: { l: number; r: number; t: number; b: number }, X: [number, number], Y: [number, number], tx: [number, string][], ty: [number, string][], log = false): Axes => {
	const f = (v: number) => (log ? Math.log(v) : v);
	const x = (v: number) => box.l + ((box.r - box.l) * (f(v) - f(X[0]))) / (f(X[1]) - f(X[0]));
	const y = (v: number) => box.b - ((box.b - box.t) * (f(v) - f(Y[0]))) / (f(Y[1]) - f(Y[0]));
	mk(p, 'path', { class: 'gx-grid', d: tx.map(([v]) => `M${f1(x(v))} ${f1(box.t)}V${f1(box.b)}`).join('') + ty.map(([v]) => `M${f1(box.l)} ${f1(y(v))}H${f1(box.r)}`).join('') });
	mk(p, 'path', { class: 'gx-frame', d: `M${f1(box.l)} ${f1(box.t)}V${f1(box.b)}H${f1(box.r)}` });
	for (const [v, s] of tx) label(p, s, x(v), box.b + 17, 't-num t-small');
	for (const [v, s] of ty) label(p, s, box.l - 6, y(v) + 4, 't-num t-small', 'end');
	return { x, y };
};

/**
 * A vertical line that is moved over a drawing: by the mouse or a finger anywhere in `area` (a vertical swipe still scrolls the page) and by the arrow keys,
 * one `step`, with Shift ten. `at(x)` gives the value at a place, `put` gets the new value.
 */
export const hairline = (
	svg: SVGSVGElement,
	area: { x: number; y: number; w: number; h: number },
	y: [number, number],
	o: { name: string; min: number; max: number; step: number; at: (x: number) => number; get: () => number; put: (v: number) => void },
) => {
	const zone = mk(svg, 'rect', { class: 'gx-drag', x: f1(area.x), y: f1(area.y), width: f1(area.w), height: f1(area.h), fill: 'transparent' });
	const g = mk(svg, 'g', { class: 'gx-drag', tabindex: 0, role: 'slider', 'aria-label': o.name, 'aria-valuemin': o.min, 'aria-valuemax': o.max });
	mk(g, 'rect', { x: -16, y: f1(y[0]), width: 32, height: f1(y[1] - y[0]), fill: 'transparent' });
	mk(g, 'path', { class: 'gx-hair', d: `M0 ${f1(y[0] + 12)}V${f1(y[1])}` });
	mk(g, 'path', { class: 'gx-grip', d: `M-7.5 ${f1(y[0])}h15v10l-7.5 8l-7.5 -8z` });
	const set = (v: number) => o.put(clamp((Math.round(v / o.step) * o.step - o.min) / (o.max - o.min)) * (o.max - o.min) + o.min);
	for (const e of [zone, g]) {
		let held = false;
		e.addEventListener('pointerdown', (ev) => {
			held = true;
			e.setPointerCapture(ev.pointerId);
			set(o.at(svgPoint(svg, ev).x));
		});
		e.addEventListener('pointermove', (ev) => held && set(o.at(svgPoint(svg, ev).x)));
		for (const s of ['pointerup', 'pointercancel']) e.addEventListener(s, () => (held = false));
	}
	g.addEventListener('keydown', (e) => {
		const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
		if (!d) return;
		e.preventDefault();
		set(o.get() + d * o.step * (e.shiftKey ? 10 : 1));
	});
	return (x: number, text: string) => {
		g.setAttribute('transform', `translate(${f1(x)} 0)`);
		g.setAttribute('aria-valuenow', String(o.get()));
		g.setAttribute('aria-valuetext', text);
	};
};
