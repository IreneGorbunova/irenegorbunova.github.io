/**
 * Two reflections of one ray at a thin layer, drawn as the light really goes: down to the upper surface, there a part back (ray 1),
 * the rest through the layer to its lower surface, a part of it back and out (ray 2). Used for a soap film and for the air gap of
 * Newton's rings. Phases: waves.ts, filmPhases (light straight down).
 *
 * The rays are spread sideways only to be seen apart: every phase depends on the height that the light has passed, never on the
 * slanted length. So the drawing is exact for light that falls straight down: a layer of the drawn thickness T holds 2hn/λ waves
 * on the way there and back, and waves 1 and 2 are to be compared at one height. Crests are drawn to the right of a ray, whichever
 * way it runs (the field E to the right), troughs to the left.
 */
import { along, bracket, f1, midHead, mk } from './ui';
import { TAU, filmPhases } from './waves';

export interface Layer {
	/** Refractive indices above, in and below the layer; its thickness h and the wavelength in vacuum nm, both in нм. */
	n: [number, number, number];
	h: number;
	nm: number;
}
export interface Look {
	/** The point of ray 1 on the upper surface, px. */
	x: number;
	top: number;
	/** px per нм along the height, for the layer and for the waves alike. */
	px: number;
	/** The angle of the rays with the vertical above the layer, rad; inside it follows from the law of refraction. */
	tilt: number;
	/** Height of the drawn part of the rays above and below the layer, px. */
	up: number;
	down: number;
	/** Amplitude of the drawn waves, px; the color of the light. */
	amp: number;
	color: string;
	/** Every `mark`-th crest carries a dot (0: none). */
	mark?: number;
	/** The place of the arrow heads on the outgoing rays, a share of their drawn part. */
	head?: number;
	/** The same for the falling ray, where no lamp shows its direction. */
	fall?: number;
}
type P = [number, number];

/** The points of the drawing: where ray 1 is reflected, where ray 2 is reflected, where it comes out, and px of the thickness. */
export const layerPoints = ({ n, h }: Layer, { x, top, px, tilt }: Look) => {
	const T = h * px;
	const step = T * Math.tan(Math.asin((Math.sin(tilt) * n[0]) / n[1]));
	return { T, up1: [x, top] as P, low: [x + step, top + T] as P, out: [x + 2 * step, top] as P };
};

/** Draws the rays into `g`; the returned function sets the waves at the time measured in periods. */
export const twoRays = (g: Element, layer: Layer, look: Look) => {
	const { n, h, nm } = layer;
	const { top, px, up, down, amp, color, mark = 0, head = 0.97 } = look;
	const { T, up1, low, out } = layerPoints(layer, look);
	const dx = Math.tan(look.tilt);
	const [k1, k2] = [n[0], n[1]].map((v) => v / (nm * px)); // waves per px of height above and in the layer
	const ph = filmPhases(...n, h, nm);
	const lost2 = n[2] > n[1] ? Math.PI : 0; // the part of ph.two that belongs to the reflection
	const from: P = [up1[0] - up * dx, top - up];
	const [to1, to2]: P[] = [
		[up1[0] + up * dx, top - up],
		[out[0] + up * dx, top - up],
	];
	const on: P = [low[0] + down * Math.tan(Math.asin((Math.sin(look.tilt) * n[0]) / n[2])), top + T + down];
	const line = (a: P, b: P, cls: string) => mk(g, 'path', { class: cls, d: `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}` });
	mk(g, 'path', { class: 'isv-dim is-d', d: `M${f1(up1[0])} ${f1(up1[1])}L${f1(low[0])} ${f1(low[1])}L${f1(out[0])} ${f1(out[1])}` }).style.strokeWidth = '3.4';
	for (const [a, b] of [[from, up1], [up1, to1], [out, to2], [low, on]] as [P, P][]) {
		const p = line(a, b, 'isv-ray');
		p.style.cssText = `stroke: ${color}; stroke-width: 1.3; opacity: 0.55`;
	}
	const heads = (look.fall ? midHead(...from, ...up1, look.fall, 9) : '') + midHead(...low, ...on, 0.96, 9) + midHead(...up1, ...to1, head, 10) + midHead(...out, ...to2, head, 10);
	mk(g, 'path', { d: heads }).style.fill = color;
	/** The parts of the way: from, to, waves passed since the upper surface at the start, waves per px of height, phase. */
	const parts: [P, P, number, number, number][] = [
		[from, up1, -up * k1, k1, 0],
		[up1, to1, 0, k1, ph.one],
		[up1, low, 0, k2, 0],
		[low, out, T * k2, k2, lost2],
		[out, to2, 2 * T * k2, k1, lost2],
	];
	const paths = parts.map(() => {
		const p = mk(g, 'path', { class: 'isv-wave' });
		p.style.stroke = color;
		return p;
	});
	const dots = parts.map(() => mk(g, 'circle', { class: 'isv-mark', r: 4.6 }));
	return (time: number) => {
		const near = mark ? time - mark * Math.floor((time + up * k1) / mark) : 0; // waves the marked crest has passed since the surface
		parts.forEach(([a, b, s0, k, p], i) => {
			const [L, high] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.abs(b[1] - a[1])];
			const right = b[1] > a[1] ? 1 : -1; // along() shifts to the left of the way
			if (high < 0.5) return paths[i].setAttribute('d', '');
			paths[i].setAttribute('d', along(...a, ...b, (s) => right * amp * Math.cos(TAU * (s0 + (s / L) * high * k - time) + p), 1.5));
			const u = (near - s0) / (high * k);
			const show = mark > 0 && u >= 0 && u < 1;
			dots[i].style.display = show ? '' : 'none';
			if (!show) return;
			const v = right * amp * Math.cos(p);
			const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
			dots[i].setAttribute('cx', f1(a[0] + (b[0] - a[0]) * u + uy * v));
			dots[i].setAttribute('cy', f1(a[1] + (b[1] - a[1]) * u - ux * v));
			dots[i].classList.toggle('is-low', Math.cos(p) < 0);
		});
	};
};

/** The spot of a reflection: gold where half a wave is lost. */
export const spot = (g: Element, [x, y]: P, lost: boolean) => mk(g, 'circle', { class: `isv-spot${lost ? ' is-lost' : ''}`, cx: f1(x), cy: f1(y), r: lost ? 5 : 3.6 });

/** The bracket of the thickness h at the height range top … top + T, its letter at the side of `sign`. */
export const thickness = (g: Element, x: number, top: number, T: number, sign: 1 | -1 = 1) => {
	mk(g, 'path', { class: 'isv-dim is-h', d: T > 14 ? bracket(x, top, x, top + T, 5) : `M${f1(x - 5)} ${f1(top)}h10M${f1(x - 5)} ${f1(top + T)}h10M${f1(x)} ${f1(top - 14)}V${f1(top)}M${f1(x)} ${f1(top + T)}v14` });
	mk(g, 'text', { class: 't-i t-b t-h t-plate', x: f1(x + sign * 9), y: f1(top + T / 2 + 5), 'text-anchor': sign > 0 ? 'start' : 'end' }, 'h');
};

export interface Rows {
	x0: number;
	x1: number;
	/** The axes of wave 1, wave 2 and their sum. */
	y: [number, number, number];
	amp: number;
	/** px of a wavelength. */
	lam: number;
	color: string;
}
/** Waves 1 and 2 after the reflection and their sum on one axis; the dashed lines go through the crests of wave 1. */
export const waveRows = (g: Element, { n, h, nm }: Layer, { x0, x1, y, amp, lam, color }: Rows) => {
	const ph = filmPhases(...n, h, nm);
	['1', '2', '1 + 2'].forEach((s, i) => {
		mk(g, 'path', { class: 'ln', d: `M${f1(x0)} ${y[i]}H${f1(x1)}` });
		mk(g, 'text', { class: 't-b isv-n', x: f1(x0 - 7), y: y[i] + 5, 'text-anchor': 'end' }, s);
	});
	const crests = mk(g, 'path', { class: 'isv-crest' });
	const curves = y.map((_, i) => {
		const p = mk(g, 'path', { class: 'isv-wave' });
		p.style.stroke = color;
		if (i === 2) p.style.strokeWidth = '3';
		return p;
	});
	return (time: number) => {
		const f = (p: number) => (s: number) => Math.cos(TAU * (s / lam - time) - p);
		const [a, b] = [f(ph.one), f(ph.two)];
		[a, b, (s: number) => a(s) + b(s)].forEach((w, i) => curves[i].setAttribute('d', along(x0, y[i], x1, y[i], (s) => amp * w(s), 2)));
		let d = '';
		const first = (((time + ph.one / TAU) % 1) + 1) % 1;
		for (let s = first * lam; s <= x1 - x0; s += lam) d += `M${f1(x0 + s)} ${y[0] - amp - 6}V${y[2]}`;
		crests.setAttribute('d', d);
	};
};
