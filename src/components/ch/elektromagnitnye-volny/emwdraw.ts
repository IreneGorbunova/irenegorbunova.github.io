/**
 * Client drawing helpers of «Электромагнитные волны» (grade 11) on top of the grade-9 set (ch/elektromagnitnye-volny-svet/
 * evs.ts): vector labels that move with a transform, ⊙/⊗ marks, the electron and proton signs, a vector letter in HTML.
 */
import { el } from '../g7/kit';
import { vlab } from '../magnitnoe-pole/vl';
export { el, set, fmt, fmtTrim, loop, segment, clamp, ease } from '../g7/kit';
export { view, bracket, newArrow, type View } from '../elektromagnitnye-volny-svet/evs';

export const f1 = (v: number) => v.toFixed(1);
export const TAU = Math.PI * 2;
type Color = 'e' | 'b' | 'c' | 'l' | 'ink';

/** A vector letter («E», «B», «υ») with its arrow in the color of the quantity; returns a function that moves it. */
export const vecLabel = (g: Element, sym: string, color: Color, fs = 16) => {
	const o = el('g', { class: 'emw-vl' });
	o.innerHTML = vlab(sym, '', `vl--${color}`, fs);
	g.append(o);
	return (x: number, y: number, opacity = 1) => {
		o.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
		o.setAttribute('opacity', String(opacity));
	};
};
/** The same letter in HTML text. */
export const vecHtml = (sym: string, color?: Color) => `<span class="mpv${/[a-zυ]/.test(sym) ? ' mpv--lc' : ''}${color ? ` emw-c-${color}` : ''}"><i>${sym}</i></span>`;

/** A field along the line of sight: ⊙ toward the viewer (sign > 0) or ⊗ away; `size` 0…1 scales it, 0 hides it. */
export const newDot = (g: Element, color: Color, r = 7) => {
	const o = el('g', { class: `emw-dot emw-dot--${color}` });
	const ring = el('circle', { r });
	const mark = el('path');
	o.append(ring, mark);
	g.append(o);
	const q = r * 0.6;
	return (x: number, y: number, sign: number, size = 1, opacity = 1) => {
		o.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${size.toFixed(3)})`);
		o.setAttribute('opacity', size < 0.02 ? '0' : String(opacity));
		mark.setAttribute('d', sign > 0 ? 'M-0.7 0a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0' : `M${-q} ${-q}L${q} ${q}M${q} ${-q}L${-q} ${q}`);
	};
};

/** A charge: a disk with «+» (red) or «−» (blue). */
export const newCharge = (g: Element, sign: 1 | -1, r = 6) => {
	const o = el('g', { class: `emw-q emw-q--${sign > 0 ? 'p' : 'n'}` });
	const a = r * 0.55;
	o.append(el('circle', { r }), el('path', { d: sign > 0 ? `M${-a} 0H${a}M0 ${-a}V${a}` : `M${-a} 0H${a}` }));
	g.append(o);
	return (x: number, y: number, opacity = 1) => {
		o.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
		o.setAttribute('opacity', opacity.toFixed(2));
	};
};

/** A filled arrowhead with its middle at (x, y), pointing along (ux, uy). */
export const headAt = (x: number, y: number, ux: number, uy: number, l = 8, w = 4) => {
	const n = Math.hypot(ux, uy) || 1;
	const a = (ux / n) * (l / 2);
	const b = (uy / n) * (l / 2);
	const px = (-uy / n) * w;
	const py = (ux / n) * w;
	return `M${f1(x + a)} ${f1(y + b)}L${f1(x - a + px)} ${f1(y - b + py)}L${f1(x - a - px)} ${f1(y - b - py)}Z`;
};

/** Half of an ellipse centered at (cx, cy) as a path, from the parameter a0 to a1 (radians; x = rx cos, y = ry sin, y down). */
export const arcPath = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) =>
	`M${f1(cx + rx * Math.cos(a0))} ${f1(cy + ry * Math.sin(a0))}A${rx} ${ry} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f1(cx + rx * Math.cos(a1))} ${f1(cy + ry * Math.sin(a1))}`;

/** Play and pause of a model: the button text and state follow; returns whether the model runs. */
export const playButton = (btn: HTMLButtonElement, on: () => void, start = true) => {
	let run = start;
	const paint = () => {
		btn.textContent = run ? 'Пауза' : 'Пуск';
		btn.setAttribute('aria-label', run ? 'Остановить' : 'Запустить');
	};
	const set = (v: boolean) => {
		run = v;
		paint();
		if (run) on();
	};
	btn.addEventListener('click', () => set(!run));
	paint();
	return { running: () => run, set };
};
