/** Client helpers of the figures of «Световые кванты. Фотоэффект» (grade 11); the shared ones are re-exported, not copied. */
export { mk, f1, slider, loop, fmt, fmtInt, svgPoint, ease, clamp, press, poly, uid, scheme } from '../izluchenie-i-spektry/ui';
export { segment, rng } from '../g7/kit';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { vecArrows } from '../mehanicheskie-kolebaniya/mk';
export { head, halo } from '../izluchenie-i-spektry/draw';
import { mk } from '../izluchenie-i-spektry/ui';
import { head as headOf } from '../izluchenie-i-spektry/draw';
import { packet } from './draw';
import { METALS, lightColor } from './physics';

/** The share of the way from a to b done at t, 0 … 1. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const metalOf = (id: string) => METALS.find((m) => m.id === id)!;

/** The drawn distance of the crests of a photon, px: proportional to the wavelength (400 нм is 8 px). */
export const crests = (nm: number) => nm / 50;
/** A photon in `p`, a wave packet in the color of its light: move(x, y, angle) puts its middle, fade(0 … 1) sets its opacity. */
export const photon = (p: Element, nm: number, len = 34, amp = 5) => {
	const e = mk(p, 'path', { class: 'fe-photon', d: packet(0, 0, 0, len, crests(nm), amp) });
	e.style.stroke = lightColor(nm);
	return {
		e,
		move: (x: number, y: number, angle = 0) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})`),
		fade: (o: number) => e.setAttribute('opacity', o.toFixed(2)),
		remove: () => e.remove(),
	};
};
export type Photon = ReturnType<typeof photon>;

/** An electron: a blue ball with a minus. */
export const electron = (p: Element, r = 5) => {
	const g = mk(p, 'g');
	mk(g, 'circle', { class: 'fe-e', r });
	mk(g, 'path', { class: 'fe-minus', d: `M${-r * 0.5} 0H${r * 0.5}` });
	return { g, move: (x: number, y: number) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`), fade: (o: number) => g.setAttribute('opacity', o.toFixed(2)) };
};
export type Electron = ReturnType<typeof electron>;

/** The buttons with metals inside `group`: `pick` gets the metal of the pressed one. */
export const metals = (group: Element, pick: (m: (typeof METALS)[number]) => void) => {
	const btns = [...group.querySelectorAll<HTMLButtonElement>('[data-metal]')];
	for (const b of btns)
		b.addEventListener('click', () => {
			for (const o of btns) o.setAttribute('aria-pressed', String(o === b));
			pick(metalOf(b.dataset.metal!));
		});
};
/** A button that switches something on and off. */
export const toggle = (b: HTMLButtonElement, on: (v: boolean) => void) =>
	b.addEventListener('click', () => {
		const v = b.getAttribute('aria-pressed') !== 'true';
		b.setAttribute('aria-pressed', String(v));
		on(v);
	});

/** The body of a lamp whose mouth has its middle at (x, y) and looks along (u, v); returns the mouth, which takes the color of the light. */
export const lampBody = (p: Element, x: number, y: number, u: number, v: number) => {
	const at = (s: number, t: number) => `${(x + u * s - v * t).toFixed(1)} ${(y + v * s + u * t).toFixed(1)}`;
	mk(p, 'path', { class: 'fe-metal', d: `M${at(-3, -9)}L${at(-3, 9)}L${at(-24, 9)}L${at(-24, -9)}Z` });
	return mk(p, 'path', { d: `M${at(-3, -8)}L${at(-3, 8)}L${at(0, 8)}L${at(0, -8)}Z` });
};
/** The markup of a letter with an index for an SVG text. */
export const letter = (a: string, index = '', cls = '') => `<tspan class="t-i ${cls}">${a}</tspan>${index ? `<tspan dy="3" font-size="0.75em">${index}</tspan><tspan dy="-3">\u200b</tspan>` : ''}`;
/** An arrow with its head at the end (x2, y2), in the classes of the shaft and of the head. */
export const arrow = (p: Element, x1: number, y1: number, x2: number, y2: number, shaft: string, tip: string, h = 9) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [u, v] = [(x2 - x1) / L, (y2 - y1) / L];
	mk(p, 'path', { class: shaft, d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x2 - u * h * 0.8).toFixed(1)} ${(y2 - v * h * 0.8).toFixed(1)}` });
	mk(p, 'path', { class: tip, d: headOf(x2, y2, u, v, h) });
};
