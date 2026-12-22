/**
 * Client drawing helpers shared by the figures of «Интерференция и дифракция волн. Стоячие волны» (grade 11): the ripple
 * tank on a canvas, labels that keep clear of lines and of each other, a movable point with mouse, touch and keyboard.
 * The physics is in interf.ts; numbers, arrows and paths come from «Механические колебания» (mk.ts).
 */
export { f1, num, numT, lab, setArrow, poly, press, arrowSvg } from '../mehanicheskie-kolebaniya/mk';
export { loop, drag, svgPoint, el, clamp, ease } from '../g7/kit';
import { svgPoint } from '../g7/kit';

// ------------------------------------------------------------------------------------------------ water
/** A steady field on a grid of nx × ny cells: the value at the phase wt is re·cos wt + im·sin wt. */
export interface Field {
	re: Float32Array;
	im: Float32Array;
}
export const newField = (nx: number, ny: number): Field => ({ re: new Float32Array(nx * ny), im: new Float32Array(nx * ny) });

/** Any CSS color of the figure as [r, g, b]: painted on one pixel and read back (color-mix() has no numeric form). */
const pixel = (() => {
	let c: CanvasRenderingContext2D | null = null;
	return (css: string): number[] => {
		c ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
		c.fillStyle = css;
		c.fillRect(0, 0, 1, 1);
		return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)];
	};
})();
const LEVELS = 512;
const RANGE = 2; // the palette covers values −RANGE … RANGE

/**
 * Water seen from above on `canvas` (its own size nx × ny cells, stretched smoothly by CSS): troughs dark, crests light,
 * the colors from the variables --iv-w0 (trough), --iv-w1 (still water), --iv-w2 (crest) of IvStyles. `gain`: the value
 * drawn near the full contrast is about 1/gain. draw() sums the layers, each with its own phase; the palette follows the theme.
 */
export const newRipple = (canvas: HTMLCanvasElement, gain: number) => {
	const nx = canvas.width;
	const ny = canvas.height;
	const ctx = canvas.getContext('2d')!;
	const img = ctx.createImageData(nx, ny);
	const px = new Uint32Array(img.data.buffer);
	const lut = new Uint32Array(LEVELS);
	let last: [Field, number][] = [];
	const paint = () => {
		const cs = getComputedStyle(canvas);
		const [a, b, c] = ['--iv-w0', '--iv-w1', '--iv-w2'].map((v) => {
			canvas.style.color = `var(${v})`;
			return pixel(cs.color);
		});
		canvas.style.color = '';
		for (let i = 0; i < LEVELS; i++) {
			const v = Math.tanh(((i / (LEVELS - 1)) * 2 - 1) * RANGE * gain);
			const to = v < 0 ? a : c;
			const m = [0, 1, 2].map((j) => Math.round(b[j] + (to[j] - b[j]) * Math.abs(v)));
			lut[i] = (255 << 24) | (m[2] << 16) | (m[1] << 8) | m[0];
		}
	};
	const draw = (layers: [Field, number][]) => {
		last = layers;
		const k = (LEVELS - 1) / (2 * RANGE);
		const co = layers.map(([f, wt]) => ({ re: f.re, im: f.im, c: Math.cos(wt) * k, s: Math.sin(wt) * k }));
		const one = co[0];
		const two = co[1];
		for (let i = 0; i < px.length; i++) {
			let v = one.re[i] * one.c + one.im[i] * one.s + LEVELS / 2;
			if (two) v += two.re[i] * two.c + two.im[i] * two.s;
			px[i] = lut[v < 0 ? 0 : v > LEVELS - 1 ? LEVELS - 1 : v | 0];
		}
		ctx.putImageData(img, 0, 0);
	};
	/** The same water from ready values, one per cell (waves that are not of one frequency). */
	const show = (v: Float32Array) => {
		const k = (LEVELS - 1) / (2 * RANGE);
		for (let i = 0; i < px.length; i++) {
			const n = v[i] * k + LEVELS / 2;
			px[i] = lut[n < 0 ? 0 : n > LEVELS - 1 ? LEVELS - 1 : n | 0];
		}
		ctx.putImageData(img, 0, 0);
	};
	paint();
	new MutationObserver(() => {
		paint();
		if (last.length) draw(last);
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	return { nx, ny, draw, show };
};

/** A step for `loop`: calls `step(dt)` at most `fps` times a second while `on()` holds, then the loop sleeps until woken. */
export const throttled = (fps: number, step: (dt: number) => void, on: () => boolean = () => true) => {
	let acc = 0;
	return (dt: number) => {
		if (!on()) return false;
		acc += dt;
		if (acc >= 0.97 / fps) {
			step(acc);
			acc = 0;
		}
		return true;
	};
};
/** Markup of a readout that takes one of several texts: the room is that of the longest, so the model never changes its height. */
export const oneOf = (all: string[], now: string) => `<b class="iv-var">${all.map((s) => `<span${s === now ? '' : ' aria-hidden="true" class="is-off"'}>${s}</span>`).join('')}</b>`;
/** v limited to lo … hi. */
export const limit = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// ------------------------------------------------------------------------------------------------ labels
export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}
export type Seg = [number, number, number, number];
const cover = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const crossed = (b: Box, [x1, y1, x2, y2]: Seg) => {
	const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2) + 1;
	let hits = 0;
	for (let i = 0; i <= n; i++) {
		const x = x1 + ((x2 - x1) * i) / n;
		const y = y1 + ((y2 - y1) * i) / n;
		if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) hits++;
	}
	return hits;
};
/**
 * Puts the text at the first of the candidate centers where it touches no box, no line and not the frame, or at the one
 * where it touches least; returns its box, to be passed on as an obstacle for the next label.
 */
export const placeLabel = (t: SVGTextElement, centers: [number, number][], frame: Box, boxes: Box[], segs: Seg[], pad = 2): Box => {
	t.setAttribute('text-anchor', 'middle');
	const bb = t.getBBox();
	const base = Number(t.getAttribute('y') ?? 0);
	const up = base - bb.y; // from the top of the text to its baseline
	let best: Box = { x: 0, y: 0, w: bb.width, h: bb.height };
	let low = Infinity;
	for (const [cx, cy] of centers) {
		const b = { x: cx - bb.width / 2 - pad, y: cy - bb.height / 2 - pad, w: bb.width + 2 * pad, h: bb.height + 2 * pad };
		const area = b.w * b.h;
		let bad = (area - cover(b, frame)) * 4;
		for (const o of boxes) bad += cover(b, o) * 3;
		for (const s of segs) bad += crossed(b, s) * 6;
		if (bad < low - 1e-6) {
			low = bad;
			best = b;
		}
		if (bad === 0) break;
	}
	t.setAttribute('x', (best.x + best.w / 2).toFixed(1));
	t.setAttribute('y', (best.y + pad + up).toFixed(1));
	return best;
};
/** Centers for a label beside a segment: at several places along it, on both sides, clear of the line by `gap`. */
export const besideSegment = ([x1, y1, x2, y2]: Seg, w: number, h: number, gap = 4, at = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]): [number, number][] => {
	const L = Math.hypot(x2 - x1, y2 - y1) || 1;
	const nx = -(y2 - y1) / L;
	const ny = (x2 - x1) / L;
	const off = (Math.abs(nx) * w) / 2 + (Math.abs(ny) * h) / 2 + gap;
	return at.flatMap((k) => [1, -1].map((s): [number, number] => [x1 + (x2 - x1) * k + s * nx * off, y1 + (y2 - y1) * k + s * ny * off]));
};
/** Centers for a label around a point, `r` away from it. */
export const aroundPoint = (x: number, y: number, r: number): [number, number][] => [0, 180, 60, -60, 120, -120, 90, -90].map((a) => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)]);

// ------------------------------------------------------------------------------------------------ a movable point
/**
 * Makes `handle` movable with a mouse, a finger and the arrow keys. `move(x, y)` gets the wanted point in the units of
 * the viewBox and the caller limits it; `get()` is the present point; an arrow key moves it by `step` (px of the viewBox).
 */
export const movable = (handle: SVGGraphicsElement, svg: SVGSVGElement, get: () => [number, number], move: (x: number, y: number) => void, step: [number, number]) => {
	let off: [number, number] | null = null;
	handle.setAttribute('tabindex', '0');
	handle.classList.add('drag');
	// a finger on the handle moves it and never scrolls the page (touch-action alone does not work on an SVG group)
	handle.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
	handle.addEventListener('pointerdown', (e) => {
		const p = svgPoint(svg, e);
		const [x, y] = get();
		off = [x - p.x, y - p.y];
		handle.setPointerCapture(e.pointerId);
		e.preventDefault();
		handle.focus({ preventScroll: true });
	});
	handle.addEventListener('pointermove', (e) => {
		if (!off) return;
		const p = svgPoint(svg, e);
		move(p.x + off[0], p.y + off[1]);
	});
	const end = () => (off = null);
	handle.addEventListener('pointerup', end);
	handle.addEventListener('pointercancel', end);
	handle.addEventListener('keydown', (e) => {
		const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
		if (!d) return;
		e.preventDefault();
		const [x, y] = get();
		move(x + d[0] * step[0], y + d[1] * step[1]);
	});
};
