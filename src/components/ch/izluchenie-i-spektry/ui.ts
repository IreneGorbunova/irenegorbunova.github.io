/** Client helpers of the figures of «Излучение и спектры» (grade 11); the shared ones are re-exported, not copied. */
import { mk } from '../radiosvyaz/ui';
export { mk, f1, slider } from '../radiosvyaz/ui';
export { loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, NS } from '../g7/kit';
export { press, poly, nice } from '../mehanicheskie-kolebaniya/mk';
export { limit } from '../interferenciya-voln/ui';

let serial = 0;
/** An id that no other figure of the page has. */
export const uid = (s: string) => `spk-${s}-${serial++}`;

/**
 * A drawing laid out anew for its width, one unit is one pixel of the page; `render` gets the width, the height and whether the
 * layout for a narrow figure is needed. In «Полный экран» with the drawing beside the controls (SpStyles gives it an aspect-ratio
 * there) it is always `fsW` units wide, however small the view lays the figure out before it enlarges it: this is what stage() of
 * radiosvyaz/ui.ts does only above 440 px.
 */
export const scheme = (svg: SVGSVGElement, render: (W: number, H: number, narrow: boolean) => void, fsW = 640) => {
	let last = '';
	const run = () => {
		const cs = getComputedStyle(svg);
		const px = parseFloat(cs.width);
		const beside = !!svg.closest('.igf-view') && cs.aspectRatio !== 'auto';
		const z = beside ? px / fsW : 1;
		const [W, H] = [px / z, parseFloat(cs.height) / z];
		const now = `${W.toFixed(1)} ${H.toFixed(1)}`;
		if (!(W > 0 && H > 0) || now === last) return;
		last = now;
		svg.setAttribute('viewBox', `0 0 ${now}`);
		render(W, H, W < 480);
	};
	new ResizeObserver(run).observe(svg);
	run();
};

/** The text at (x, y) in lines not wider than `max` px, the next line `lh` lower. Returns the number of lines. */
export const wrap = (p: Element, s: string, x: number, y: number, max: number, lh = 16, a: Record<string, string | number> = {}) => {
	const t = mk(p, 'text', { x, y, ...a });
	let line = mk(t, 'tspan', { x });
	let n = 1;
	for (const word of s.split(' ')) {
		const was = line.textContent!;
		line.textContent = was ? `${was} ${word}` : word;
		if (was && line.getComputedTextLength() > max) {
			line.textContent = was;
			line = mk(t, 'tspan', { x, dy: lh }, word);
			n++;
		}
	}
	return n;
};
/** A wave along x as path data: from (0, 0) to (len, 0), wavelength wl, amplitude a, phase in turns; the ends fade in. */
export const wave = (len: number, wl: number, a: number, phase = 0) => {
	let d = '';
	const n = Math.ceil(len / 1.5);
	for (let i = 0; i <= n; i++) {
		const x = (len * i) / n;
		const env = Math.min(1, x / 6, (len - x) / 6);
		d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(-a * env * Math.sin(2 * Math.PI * (x / wl - phase))).toFixed(1)}`;
	}
	return d;
};
