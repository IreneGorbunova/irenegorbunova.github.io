/**
 * Client helpers of the models of «Радиосвязь. Радиолокация»: a drawing whose unit is one pixel of the page, SVG elements,
 * and the wiring of sliders. Loops, number formats and button groups come from g7/kit.ts.
 */
import { NS } from '../g7/kit';

export const f1 = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1));

/** A new SVG element inside `p` (kit's el() without a parent). */
export const mk = <K extends keyof SVGElementTagNameMap>(p: Element, tag: K, a: Record<string, string | number> = {}, text?: string): SVGElementTagNameMap[K] => {
	const e = document.createElementNS(NS, tag);
	for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
	if (text !== undefined) e.textContent = text;
	p.append(e);
	return e;
};

/**
 * A drawing that is laid out anew for its width, so its labels keep their size on a phone and on a wide screen: one unit
 * of the viewBox is one pixel of the page. In «Полный экран» the drawing is `fsW` units wide, so everything in it, the
 * labels too, grows with the screen. The size itself comes from the styles (--rs-h, --rs-hm, --rs-ar in RsStyles.astro).
 * `render` gets the width and the height.
 */
export const stage = (svg: SVGSVGElement, render: (W: number, H: number) => void, fsW = 640) => {
	let last = '';
	const run = () => {
		const cs = getComputedStyle(svg); // the layout size, without the scale of «Полный экран»
		const px = parseFloat(cs.width);
		const z = svg.closest('.igf-view') && px > 440 ? px / fsW : 1; // on a phone the view keeps the page's size
		const W = px / z;
		const H = parseFloat(cs.height) / z;
		if (!(W > 0 && H > 0) || `${W} ${H}` === last) return;
		last = `${W} ${H}`;
		svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
		render(W, H);
	};
	new ResizeObserver(run).observe(svg);
	run();
};

/** The slider marked data-in="name": its value now, and a call on every change. */
export const slider = (root: Element, name: string, on: () => void) => {
	const i = root.querySelector<HTMLInputElement>(`[data-in="${name}"]`)!;
	i.addEventListener('input', on);
	return i;
};

/** A crest of a wave: an arc of a circle of radius r around (x, y), ±half (rad) about the direction dir (rad). */
export const crest = (x: number, y: number, r: number, dir: number, half: number) => {
	const p = (a: number) => `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`;
	return `M${p(dir - half)} A${f1(r)} ${f1(r)} 0 0 1 ${p(dir + half)}`;
};
