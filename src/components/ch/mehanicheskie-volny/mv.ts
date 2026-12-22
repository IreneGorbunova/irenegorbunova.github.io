/**
 * Client helpers of the figures of «Механические волны» (grade 11). The physics is in wave.ts and chain.ts; numbers,
 * labels, arrows and buttons come from the neighbors (mk.ts, g7/kit.ts, vdv.ts), re-exported here in one place.
 */
import { loop } from '../g7/kit';
import { f1, num } from '../mehanicheskie-kolebaniya/mk';
export { el, loop, segment, drag, svgPoint, clamp, ease } from '../g7/kit';
export { num, numT, lab, vecArrows, vecAuto, setArrow, poly, press, f1, head } from '../mehanicheskie-kolebaniya/mk';
export { bracketPath } from '../volny-dlina-volny/vdv';

/** Finder of the parts of one figure. */
export const finder = (root: Element) => <T extends Element = SVGElement>(s: string) => root.querySelector<T>(s)!;

/** Path data of y = f(x) between x1 and x2 in n steps, X and Y turn values into px. */
export const graph = (f: (x: number) => number, x1: number, x2: number, n: number, X: (x: number) => number, Y: (y: number) => number) => {
	let d = '';
	for (let i = 0; i <= n; i++) {
		const x = x1 + ((x2 - x1) * i) / n;
		d += `${i ? 'L' : 'M'}${f1(X(x))} ${f1(Y(f(x)))}`;
	}
	return d;
};

/** 0.00796 → «7,96 · 10⁻³» as HTML; numbers from 0,1 to 1000 stay plain. */
export const sci = (v: number, d = 2) => {
	if (v >= 0.1 && v < 1000) return num(v, v >= 100 ? 0 : v >= 10 ? 1 : d);
	let e = Math.floor(Math.log10(v));
	let m = v / 10 ** e;
	if (Number(m.toFixed(d)) >= 10) {
		m /= 10;
		e += 1;
	}
	return `${num(m, d)}&nbsp;·&nbsp;10<sup>${e < 0 ? '−' : ''}${Math.abs(e)}</sup>`;
};

/** A dashed or solid part shown only when `on`. */
export const show = (e: Element, on: boolean) => e.setAttribute('visibility', on ? 'visible' : 'hidden');

/**
 * «Пуск» / «Пауза» of a model: `step(dt)` advances and draws it, and returns false when the run is over. The model stops
 * by itself when it leaves the screen. Returns set(on) and the current state.
 */
export const player = (root: Element, btn: HTMLButtonElement, step: (dt: number) => boolean, onStart?: () => void) => {
	let running = false;
	const wake = loop(root, (dt) => {
		if (!running) return false;
		if (step(dt)) return true;
		set(false);
		return false;
	});
	const set = (on: boolean) => {
		if (on && !running) onStart?.();
		running = on;
		btn.textContent = on ? 'Пауза' : 'Пуск';
		btn.setAttribute('aria-pressed', String(on));
		if (on) wake();
	};
	btn.addEventListener('click', () => set(!running));
	new IntersectionObserver((en) => {
		if (!en[en.length - 1].isIntersecting && running) set(false);
	}).observe(root);
	return {
		set,
		get running() {
			return running;
		},
	};
};
