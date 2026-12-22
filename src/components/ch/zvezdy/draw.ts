/**
 * Client helpers of the figures of «Звёзды» (grade 11): stars, their inside, labels. The shared ones are re-exported, not copied.
 */
import { mk, f1 } from '../radiosvyaz/ui';
import { rng } from '../g7/kit';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { uid } from '../izluchenie-i-spektry/ui';
import { color } from './stars';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, rng, segment } from '../g7/kit';
export { press, poly } from '../mehanicheskie-kolebaniya/mk';
export { scheme, uid, wrap, wave } from '../izluchenie-i-spektry/ui';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { vecArrows } from '../elektromagnitnaya-indukciya/emi';

type Anchor = 'start' | 'middle' | 'end';
/** A label; the text may hold <tspan>; classes of ZvStyles. */
export const label = (p: Element, s: string, x: number, y: number, cls = '', anchor: Anchor = 'middle') => {
	const t = mk(p, 'text', { class: cls, x: f1(x), y: f1(y), 'text-anchor': anchor });
	t.innerHTML = s;
	return t;
};
/** A letter with an index for label(): sym('m', '1'). */
export const sym = (s: string, sub = '') => `<tspan class="t-i">${s}</tspan>${sub ? `<tspan class="t-sub" dy="4">${sub}</tspan>` : ''}`;
export const moveTo = (t: Element, x: number, y: number) => {
	t.setAttribute('x', f1(x));
	t.setAttribute('y', f1(y));
};
/** 0 before a, 1 after b, smooth between. */
export const part = (t: number, a: number, b: number) => {
	const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
	return u * u * (3 - 2 * u);
};

/** Far stars over a box, always the same for one seed. */
export const dust = (p: Element, x: number, y: number, w: number, h: number, n: number, seed = 5) => {
	const g = mk(p, 'g');
	const r = rng(seed);
	for (let i = 0; i < n; i++) mk(g, 'circle', { class: 'zv-dust', cx: f1(x + w * r()), cy: f1(y + h * r()), r: (0.4 + 0.9 * r() ** 3).toFixed(2), opacity: (0.3 + 0.6 * r()).toFixed(2) });
	return g;
};

/** A star of the temperature T with a soft glow; `set(r, T)` changes it, `g` is moved by its transform. */
export const star = (p: Element, r = 10, T = 5772, glow = 1.6) => {
	const g = mk(p, 'g');
	const id = uid('glow');
	const grad = mk(g, 'radialGradient', { id });
	const stops = [mk(grad, 'stop', { offset: 0 }), mk(grad, 'stop', { offset: (1 / glow).toFixed(2), 'stop-opacity': 0.5 }), mk(grad, 'stop', { offset: 1, 'stop-opacity': 0 })];
	const halo = mk(g, 'circle', { fill: `url(#${id})` });
	const disc = mk(g, 'circle');
	const set = (r: number, T: number) => {
		const c = color(T);
		for (const s of stops) s.setAttribute('stop-color', c);
		halo.setAttribute('r', (r * glow).toFixed(2));
		disc.setAttribute('r', r.toFixed(2));
		disc.setAttribute('fill', c);
	};
	set(r, T);
	return { g, set, to: (x: number, y: number) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`) };
};

/** An arrow: the returned function moves it; shorter than 3 px it disappears. */
export const arrow = (p: Element, stroke?: string, h = 9, w = 4.6) => {
	const g = mk(p, 'g', stroke ? { style: `--a:${stroke}` } : {});
	const s = mk(g, 'path', { class: 'zv-ar' });
	const t = mk(g, 'path', { class: 'zv-ah' });
	return Object.assign((x1: number, y1: number, x2: number, y2: number) => void setArrow(s, t, x1, y1, x2, y2, h, w), { g });
};

/** A layer inside a star: from the layer before it to the radius r (1 = the surface). */
export interface Layer {
	r: number;
	/** the class of the fill in ZvStyles: conv, rad, fire-h, fire-he, he, co */
	is: string;
	/** loops of gas or light on its way out over the layer */
	by?: 'conv' | 'rad';
	/** how many loops or rays; the pace of the light */
	n?: number;
}
/**
 * A star cut in half, drawn for the radius 100 around (0, 0): on the left its surface in the color of T, on the right its inside, the layers from the
 * center outward. `set(R, T)` scales and colors it. The loops of convection and the light move by themselves (styles).
 */
export const cutaway = (p: Element, layers: Layer[], R = 100, T = 5772) => {
	const out = mk(p, 'g');
	const halo = star(out, R, T, 1.14);
	const g = mk(out, 'g');
	const half = (r: number) => `M0 ${f1(-r)}A${f1(r)} ${f1(r)} 0 0 1 0 ${f1(r)}Z`;
	let from = 0;
	const parts = layers.map((l) => ({ ...l, a: from * 100, b: (from = l.r) * 100 }));
	for (const l of [...parts].reverse()) mk(g, 'path', { class: `zv-${l.is} ${l.is.startsWith('fire') ? 'zv-fire' : ''}`, d: half(l.b) });
	for (const l of parts) {
		const w = l.b - l.a;
		if (l.by === 'conv') {
			const n = l.n ?? 5;
			const mid = l.a ? (l.a + l.b) / 2 : l.b * 0.56;
			const across = (Math.PI * mid) / n / 2;
			for (let i = 0; i < n; i++) {
				const deg = -90 + (180 * (i + 0.5)) / n;
				mk(g, 'ellipse', { class: `zv-flow ${i % 2 ? 'is-back' : ''}`, rx: f1(l.a ? w * 0.37 : l.b * 0.33), ry: f1(across * 0.74), transform: `rotate(${f1(deg)}) translate(${f1(mid)} 0)` });
			}
		}
		if (l.by === 'rad') {
			const n = l.n ?? 6;
			for (let i = 0; i < n; i++) {
				const q = mk(g, 'g', { transform: `rotate(${f1(-90 + (180 * (i + 0.5)) / n)})` });
				const len = Math.min(26, w * 0.5);
				let d = '';
				for (let k = 0; k <= 28; k++) d += `${k ? 'L' : 'M'}${f1((len * k) / 28)} ${f1(-3 * Math.min(1, (28 - k) / 5) * Math.sin((2 * Math.PI * k) / 9.3))}`;
				mk(q, 'path', { class: 'zv-photon', style: `--from:${f1(l.a + 1)}px;--to:${f1(l.b - len - 3)}px;animation-delay:${(-3.2 * ((i * 0.37) % 1)).toFixed(2)}s`, d: `${d}M${f1(len - 4.5)} -3.6L${f1(len + 1)} 0L${f1(len - 4.5)} 3.6` });
			}
		}
	}
	const rim = mk(g, 'path', { class: 'zv-rim', d: 'M0 -100A100 100 0 0 1 0 100' });
	const set = (r: number, t: number) => {
		halo.set(r, t);
		g.setAttribute('transform', `scale(${(r / 100).toFixed(4)})`);
		rim.setAttribute('stroke', color(t));
	};
	set(R, T);
	return { g: out, set, to: (x: number, y: number) => out.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`) };
};

/** A cloud of gas that flies apart, a ring with soft edges round (0, 0): set(r, opacity, of an explosion). */
export const nebula = (p: Element) => {
	const id = uid('cloud');
	const grad = mk(p, 'radialGradient', { id });
	const stops = [[0, 0.1], [0.5, 0.16], [0.76, 0.5], [0.86, 0.85], [0.94, 0.4], [1, 0]].map(([o, a]) => mk(grad, 'stop', { offset: o, 'stop-opacity': a }));
	const c = mk(p, 'circle', { fill: `url(#${id})` });
	return (r: number, opacity: number, blast = false) => {
		stops.forEach((s, i) => s.setAttribute('stop-color', blast ? (i % 2 ? 'hsl(18, 90%, 62%)' : 'hsl(330, 75%, 66%)') : i < 3 ? 'hsl(172, 62%, 56%)' : 'hsl(350, 72%, 64%)'));
		c.setAttribute('r', f1(r));
		c.setAttribute('opacity', opacity.toFixed(2));
	};
};

/** A length of a whole step (1, 2, 5 · 10ⁿ) that takes at most `max` px at `px` px per unit. */
export const roundStep = (px: number, max: number) => {
	const e = 10 ** Math.floor(Math.log10(max / px));
	return [5, 2, 1].map((m) => m * e).find((v) => v * px <= max)!;
};
/** A scale bar with its middle at (x, y). */
export const bar = (p: Element) => {
	const line = mk(p, 'path', { class: 'zv-line' });
	const t = label(p, '', 0, 0, 't-small');
	return (x: number, y: number, len: number, s: string) => {
		line.setAttribute('d', `M${f1(x - len / 2)} ${f1(y - 4)}v8m0 -4h${f1(len)}m0 -4v8`);
		t.innerHTML = s;
		moveTo(t, x, y + 18);
	};
};

/** A number with n significant figures and thin spaces between thousands: 0,024; 1,5; 120 000. */
export const sig = (v: number, n = 2) => {
	if (!v) return '0';
	const p = Number(v.toPrecision(n));
	const digits = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(p)) + 1e-9));
	const [a, b] = p.toFixed(digits).split('.');
	const whole = a.length > 4 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : a;
	return b && +b ? `${whole},${b.replace(/0+$/, '')}` : whole;
};
/** A temperature rounded to three figures, К. */
export const kelvin = (T: number) => sig(T, 3);
