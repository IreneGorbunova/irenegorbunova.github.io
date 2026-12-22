/**
 * The spectrum as a strip of light on black with a ruler, and the movable line over it: one implementation for the pictures of
 * the kinds of spectra, the model of spectra and the task of the analysis. SVG; the light comes from spectra.ts.
 * Exposure 1 for every strip. A line is `w` px wide (at least 2, far wider than in nature); where lines overlap, their light adds up.
 */
import { css, spectrumStops, VIS } from '../interferenciya-sveta/light';
import { back, pieces, type Spectrum } from './spectra';
import { f1, fmt, limit, mk, svgPoint, uid } from './ui';

export interface StripBox {
	x: number;
	y: number;
	w: number;
	h: number;
	from?: number; // нм
	to?: number;
	line?: number; // px
	/** The least dark or bright gap, px, that is kept between two neighboring lines by moving them apart. */
	gap?: number;
}
/** px of the drawing for a wavelength. */
export const axis = (b: StripBox) => {
	const [from, to] = [b.from ?? VIS[0], b.to ?? VIS[1]];
	return (nm: number) => b.x + ((nm - from) / (to - from)) * b.w;
};

/** Draws the strip into `p`. */
export const strip = (p: Element, s: Spectrum, b: StripBox) => {
	const [from, to] = [b.from ?? VIS[0], b.to ?? VIS[1]];
	const w = b.line ?? 2;
	let X = axis(b);
	if (b.gap) {
		// two lines that would touch stand symmetrically about their middle
		const all = [...(s.bright ?? []), ...(s.dark ?? [])].map((l) => l.nm).sort((q, r) => q - r);
		const moved = new Map(all.map((nm) => [nm, X(nm)]));
		all.slice(1).forEach((nm, i) => {
			const [l, r] = [moved.get(all[i])!, moved.get(nm)!];
			const miss = w + b.gap! - (r - l);
			if (miss > 0) moved.set(all[i], l - miss / 2).set(nm, r + miss / 2);
		});
		const x0 = X;
		X = (nm) => moved.get(nm) ?? x0(nm);
	}
	mk(p, 'rect', { class: 'spk-black', x: f1(b.x), y: f1(b.y), width: f1(b.w), height: f1(b.h) });
	if (s.all) {
		const id = uid('grad');
		const g = mk(p, 'linearGradient', { id });
		const at = [...spectrumStops(from, to, Math.max(25, Math.round((to - from) / 6))).map((q) => q.nm), ...(s.edges ?? []).filter((e) => e > from && e < to).flatMap((e) => [e - 0.01, e + 0.01])].sort((q, r) => q - r);
		for (const nm of at) mk(g, 'stop', { offset: ((nm - from) / (to - from)).toFixed(5), 'stop-color': css(back(s, nm)) });
		mk(p, 'rect', { x: f1(b.x), y: f1(b.y), width: f1(b.w), height: f1(b.h), fill: `url(#${id})` });
	}
	const inside = { ...s, bright: s.bright?.filter((l) => l.nm >= from && l.nm <= to), dark: s.dark?.filter((l) => l.nm >= from && l.nm <= to) };
	for (const q of pieces(inside, X, w)) {
		const [l, r] = [Math.max(b.x, q.a), Math.min(b.x + b.w, q.b)];
		if (r > l) mk(p, 'rect', { x: l.toFixed(2), y: f1(b.y), width: (r - l).toFixed(2), height: f1(b.h), fill: css(q.c), 'shape-rendering': 'geometricPrecision' });
	}
	mk(p, 'rect', { class: 'spk-frame', x: f1(b.x - 0.5), y: f1(b.y - 0.5), width: f1(b.w + 1), height: f1(b.h + 1) });
};

/** The ruler under a strip at the height y: a tick at every `small`, a number at every `big` нм; the last number carries the unit. */
export const ruler = (p: Element, b: StripBox, y: number, small: number, big: number, digits = 0) => {
	const X = axis(b);
	const [from, to] = [b.from ?? VIS[0], b.to ?? VIS[1]];
	let d = '';
	for (let i = Math.ceil(from / small - 1e-6); i * small <= to + 1e-6; i++) d += `M${f1(X(i * small))} ${f1(y)}v${Math.abs((i * small) / big - Math.round((i * small) / big)) < 1e-6 ? 8 : 4.5}`;
	mk(p, 'path', { class: 'spk-tick', d });
	const first = Math.ceil(from / big - 1e-6);
	const last = Math.floor(to / big + 1e-6);
	const end = b.x + b.w + 10;
	for (let i = first; i <= last; i++) {
		const t = mk(p, 'text', { class: 't-num', x: f1(X(i * big)), y: f1(y + 20), 'text-anchor': 'middle' }, fmt(i * big, digits) + (i === last ? '\u00a0нм' : ''));
		if (i === last) t.setAttribute('x', f1(Math.min(X(i * big) + 11, end - t.getComputedTextLength() / 2)));
	}
};

/**
 * A movable line over one or several strips: drag anywhere in `area` (sideways; a vertical swipe still scrolls the page) or use the
 * arrow keys, 0,1 нм, with Shift 1 нм. `stick` gives the wavelengths of the lines that a drag catches within 5 px (never the keys).
 * `tap` gets a short touch that did not move.
 */
export const cursor = (
	svg: SVGSVGElement,
	area: SVGElement,
	handle: SVGElement,
	o: { box: () => StripBox; get: () => number; set: (nm: number) => void; stick?: () => number[]; tap?: (y: number, x: number) => void },
) => {
	const put = (nm: number) => {
		const b = o.box();
		o.set(Math.round(limit(nm, b.from ?? VIS[0], b.to ?? VIS[1]) * 10) / 10);
	};
	const at = (x: number) => {
		const b = o.box();
		const X = axis(b);
		let nm = (b.from ?? VIS[0]) + ((x - b.x) / b.w) * ((b.to ?? VIS[1]) - (b.from ?? VIS[0]));
		const near = (o.stick?.() ?? []).filter((l) => Math.abs(X(l) - x) < 5).sort((p, q) => Math.abs(p - nm) - Math.abs(q - nm));
		if (near.length) nm = near[0];
		put(nm);
	};
	area.style.touchAction = handle.style.touchAction = 'pan-y';
	for (const el of [area, handle]) {
		let from: { x: number; y: number } | null = null;
		let moved = false;
		el.addEventListener('pointerdown', (e) => {
			from = svgPoint(svg, e);
			moved = el === handle || !o.tap;
			el.setPointerCapture(e.pointerId);
			if (moved && el === area) at(from.x);
		});
		el.addEventListener('pointermove', (e) => {
			if (!from) return;
			const p = svgPoint(svg, e);
			if (!moved && Math.abs(p.x - from.x) > 6) moved = true;
			if (moved) at(p.x);
		});
		el.addEventListener('pointerup', () => {
			if (from && !moved) o.tap?.(from.y, from.x);
			from = null;
		});
		el.addEventListener('pointercancel', () => (from = null));
	}
	handle.setAttribute('tabindex', '0');
	handle.setAttribute('role', 'slider');
	handle.addEventListener('keydown', (e) => {
		const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[(e as KeyboardEvent).key];
		if (!d) return;
		e.preventDefault();
		put(o.get() + d * ((e as KeyboardEvent).shiftKey ? 1 : 0.1));
	});
};
/** The look of the movable line: seen in the parts `segs` (y from … to), its grip at the height yg; drawn into the handle's group. */
export const cursorLook = (g: SVGElement, segs: [number, number][], yg: number) => {
	g.replaceChildren();
	const d = segs.map(([p, q]) => `M0 ${f1(p)}V${f1(q)}`).join('');
	mk(g, 'path', { class: 'spk-under', d });
	mk(g, 'path', { class: 'spk-cur', d });
	mk(g, 'circle', { class: 'spk-hit', r: 17, cy: f1(yg) });
	mk(g, 'path', { class: 'spk-grip', d: `M-11 ${f1(yg)}l6 -6v12zM11 ${f1(yg)}l-6 -6v12zM-3.4 ${f1(yg - 6)}h6.8v12h-6.8z` });
};
