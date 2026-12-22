/**
 * Client helpers of the figures of «Дисперсия и интерференция света» (grade 11): drawings whose unit is one pixel, light
 * buttons, angle arcs, waves along a ray, a canvas of the device's resolution. Physics: light.ts, waves.ts.
 */
import { f1 } from '../radiosvyaz/ui';
import { css, lightName, ofWave } from './light';
export { stage, mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, svgPoint, ease, clamp } from '../g7/kit';
export { press, poly, arrowSvg } from '../mehanicheskie-kolebaniya/mk';
export { placeLabel, limit, throttled } from '../interferenciya-voln/ui';

/** The buttons of LightButtons.astro: calls `on` with the wavelength (0 = white) at every choice; returns the present one. */
export const lightButtons = (root: Element, on: () => void) => {
	const box = root.querySelector<HTMLElement>('[data-light]')!;
	const get = () => Number(box.querySelector<HTMLElement>('[aria-pressed="true"]')!.dataset.nm);
	const now = root.querySelector<HTMLElement>('[data-light-now]')!;
	box.addEventListener('click', (e) => {
		const b = (e.target as Element).closest('button');
		if (!b) return;
		for (const o of box.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o === b));
		now.textContent = lightName({ name: b.firstChild!.textContent!, nm: get() });
		on();
	});
	return get;
};

/** The color of a line of light on a dark picture (the same in both themes). */
export const rainbowInk = (nm: number) => `color-mix(in oklab, ${css(ofWave(nm))} 80%, #fff)`;

/** Arc of radius r about (x, y) from the screen angle a to b (rad, clockwise from the right as y points down). */
export const arc = (x: number, y: number, r: number, a: number, b: number) =>
	`M${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}A${f1(r)} ${f1(r)} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 1 : 0} ${f1(x + r * Math.cos(b))} ${f1(y + r * Math.sin(b))}`;

/** A wave drawn along the line from (x1, y1) to (x2, y2): f(s) px to the left of the way at the distance s px. */
export const along = (x1: number, y1: number, x2: number, y2: number, f: (s: number) => number, step = 1.5) => {
	const L = Math.hypot(x2 - x1, y2 - y1);
	const [ux, uy] = [(x2 - x1) / L, (y2 - y1) / L];
	const n = Math.max(2, Math.ceil(L / step));
	let d = '';
	for (let i = 0; i <= n; i++) {
		const s = (L * i) / n;
		const v = f(s);
		d += `${i ? 'L' : 'M'}${(x1 + ux * s + uy * v).toFixed(2)} ${(y1 + uy * s - ux * v).toFixed(2)}`;
	}
	return d;
};

/** A bracket |—| from (x1, y1) to (x2, y2). */
export const bracket = (x1: number, y1: number, x2: number, y2: number, tick = 4) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [nx, ny] = [(-(y2 - y1) / L) * tick, ((x2 - x1) / L) * tick];
	return `M${f1(x1 - nx)} ${f1(y1 - ny)}L${f1(x1 + nx)} ${f1(y1 + ny)}M${f1(x2 - nx)} ${f1(y2 - ny)}L${f1(x2 + nx)} ${f1(y2 + ny)}M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
};

/** An arrow from (x1, y1) to (x2, y2) as one filled-and-stroked path group: `cls` colors both (stroke and fill: currentColor). */
export const arrow = (x1: number, y1: number, x2: number, y2: number, cls = '', h = 9) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [ux, uy] = [(x2 - x1) / L, (y2 - y1) / L];
	const [bx, by] = [x2 - ux * h, y2 - uy * h];
	const w = h * 0.45;
	return `<g class="isv-ar ${cls}"><path class="isv-ar-s" d="M${f1(x1)} ${f1(y1)}L${f1(bx)} ${f1(by)}"/><path class="isv-ar-h" d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * w)} ${f1(by + ux * w)}L${f1(bx + uy * w)} ${f1(by - ux * w)}Z"/></g>`;
};
/** The head of an arrow in the middle of a ray: at the share `at` of the way. */
export const midHead = (x1: number, y1: number, x2: number, y2: number, at = 0.55, h = 8) => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const [ux, uy] = [(x2 - x1) / L, (y2 - y1) / L];
	const [tx, ty] = [x1 + (x2 - x1) * at + (ux * h) / 2, y1 + (y2 - y1) * at + (uy * h) / 2];
	const w = h * 0.45;
	return `M${f1(tx)} ${f1(ty)}L${f1(tx - ux * h - uy * w)} ${f1(ty - uy * h + ux * w)}L${f1(tx - ux * h + uy * w)} ${f1(ty - uy * h - ux * w)}Z`;
};

/** The outline that joins a small circle (x, y, r) with the great circle (X, Y, R) of a magnified view: their outer tangents. */
export const zoomCone = (x: number, y: number, r: number, X: number, Y: number, R: number) => {
	const dir = Math.atan2(Y - y, X - x);
	const open = Math.acos((r - R) / Math.hypot(X - x, Y - y));
	const on = (cx: number, cy: number, q: number, a: number) => `${f1(cx + q * Math.cos(a))} ${f1(cy + q * Math.sin(a))}`;
	return `M${on(x, y, r, dir - open)}L${on(X, Y, R, dir - open)}L${on(X, Y, R, dir + open)}L${on(x, y, r, dir + open)}Z`;
};

/** Gives the canvas the pixels of the device for its present size on the page; true when the size has changed. */
export const sharpen = (c: HTMLCanvasElement, most = 1400) => {
	const r = c.getBoundingClientRect();
	const k = Math.min(3, window.devicePixelRatio || 1, most / Math.max(r.width, r.height, 1));
	const [w, h] = [Math.max(1, Math.round(r.width * k)), Math.max(1, Math.round(r.height * k))];
	if (c.width === w && c.height === h) return false;
	c.width = w;
	c.height = h;
	return true;
};
/** Calls `on` now and whenever the size of the element on the page changes. */
export const onSize = (e: Element, on: () => void) => {
	new ResizeObserver(on).observe(e);
	on();
};
let serial = 0;
/** An id that no other figure of the page has. */
export const uid = (s: string) => `isv-${s}-${serial++}`;
