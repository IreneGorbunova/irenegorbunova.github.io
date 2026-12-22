/**
 * Client helpers shared by the figures of «Элементы теории относительности»: the marks «stands» and «moves», the player of
 * a run (Пуск / Пауза / Сначала), number formats for speeds. The drawing whose unit is one pixel (stage, mk, slider) comes from
 * «Радиосвязь», loops and button groups from g7/kit.ts, arrows from «Механические колебания».
 */
export { stage, mk, f1, slider } from '../radiosvyaz/ui';
export { loop, segment, fmt, fmtTrim, clamp, ease, rng, svgPoint } from '../g7/kit';
export { setArrow } from '../mehanicheskie-kolebaniya/mk';
export { vecArrows, vecAuto, lab } from '../elektromagnitnaya-indukciya/emi';
import { f1, mk } from '../radiosvyaz/ui';
import { fmt, fmtTrim, loop } from '../g7/kit';
import { setArrow } from '../mehanicheskie-kolebaniya/mk';
import { vecArrows } from '../elektromagnitnaya-indukciya/emi';

/** 0.5 → «0,5<i>c</i>», 1 → «<i>c</i>», 0 → «0». */
export const speedHtml = (b: number, digits = 2) => (Math.abs(b) < 1e-9 ? '0' : Math.abs(Math.abs(b) - 1) < 1e-9 ? `${b < 0 ? '−' : ''}<i>c</i>` : `${fmt(b, digits)}<i>c</i>`);
/** The same for an SVG text. */
export const speedSvg = (b: number, digits = 2) => speedHtml(b, digits).replace('<i>', '<tspan class="t-i">').replace('</i>', '</tspan>');
/** A speed near c needs a third decimal: 0.80, but 0.994. */
export const speedDigits = (b: number) => (Math.abs(b) > 0.985 ? 3 : 2);
/** 5 → «5 тактов», 3 → «3 такта», 4.3 → «4,3 такта». */
export const ticks = (n: number) => {
	const s = fmtTrim(n, 1);
	if (s.includes(',')) return `${s} такта`;
	const w = +s;
	return `${s} ${w === 1 ? 'такт' : w > 1 && w < 5 ? 'такта' : 'тактов'}`;
};

/** The hatched line of a school drawing under the body that rests: x1 … x2, its upper edge at y. */
export const restMark = (p: Element, x1: number, x2: number, y: number) => {
	const g = mk(p, 'g', { class: 'rel-rest' });
	let d = `M${f1(x1)} ${f1(y)}H${f1(x2)}`;
	for (let x = x1 + 6; x <= x2; x += 7) d += `M${f1(x)} ${f1(y)}l-5 5.5`;
	mk(g, 'path', { d });
	return g;
};

/** The velocity arrow with its letter υ⃗: set(x, y, len) puts the tail at (x, y); len 0 hides it, a negative one points left. */
export const velocity = (p: Element, side: 'above' | 'below' | 'end' = 'above') => {
	const g = mk(p, 'g', { class: 'rel-vel' });
	const shaft = mk(g, 'path', { class: 'rel-vs' });
	const head = mk(g, 'path', { class: 'rel-vh' });
	const t = mk(g, 'text', { class: 'rel-vt', 'text-anchor': 'middle' });
	mk(t, 'tspan', { class: 't-i t-vec' }, 'υ');
	let was = NaN;
	const set = (x: number, y: number, len: number) => {
		g.style.display = len ? '' : 'none';
		if (!len) return;
		g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
		if (len === was) return;
		was = len;
		setArrow(shaft, head, 0, 0, len, 0, 10, 5);
		const s = Math.sign(len);
		t.setAttribute('x', f1(side === 'end' ? len + s * 11 : len / 2));
		t.setAttribute('y', side === 'end' ? '5' : side === 'above' ? '-6' : '18');
		vecArrows(g);
	};
	set(0, 0, 30);
	document.fonts?.ready.then(() => vecArrows(g));
	return set;
};

/**
 * The run of a model with the buttons [data-play] and [data-reset]: `length()` is its duration in seconds of the screen,
 * `paint(t)` draws the moment t, 0 … length. A run stops at its end; «Пуск» then starts it anew.
 */
export const player = (root: HTMLElement, length: () => number, paint: (t: number) => void) => {
	const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
	let t = 0;
	let on = false;
	const show = () => {
		play.textContent = on ? 'Пауза' : 'Пуск';
		root.dataset.run = on ? 'on' : t > 0 ? 'held' : 'rest';
	};
	const wake = loop(root, (dt) => {
		if (!on) return false;
		t = Math.min(length(), t + dt);
		if (t >= length()) on = false;
		paint(t);
		if (!on) show();
		return on;
	});
	const reset = () => {
		t = 0;
		on = false;
		show();
		paint(0);
	};
	play.addEventListener('click', () => {
		if (!on && t >= length()) t = 0;
		on = !on;
		show();
		paint(t);
		wake();
	});
	root.querySelector('[data-reset]')!.addEventListener('click', reset);
	show();
	return { reset, now: () => t, done: () => t >= length() };
};

export type Player = ReturnType<typeof player>;

/** A picture that repeats by itself: `paint(t)` for t from 0 to T, again and again while it is on the screen; returns «from the start». */
export const cycle = (el: Element, T: number, paint: (t: number) => void) => {
	let t = 0;
	loop(el, (dt) => {
		t = (t + dt) % T;
		paint(t);
		return true;
	});
	return () => paint((t = 0));
};
