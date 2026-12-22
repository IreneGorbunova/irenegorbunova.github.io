/** Client helpers of the figures of «Физика атомного ядра» (grade 11); the shared ones are re-exported, not copied. */
export { mk, f1, slider, loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, press, poly, uid, scheme, wrap } from '../izluchenie-i-spektry/ui';
export { segment, rng } from '../g7/kit';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { halo } from '../izluchenie-i-spektry/draw';
export { lab, vecArrows } from '../elektromagnitnaya-indukciya/emi';
import { loop } from '../g7/kit';

/** The share of the way from a to b done at t, 0 … 1. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** Calls `on` once when `el` comes within 900 px of the screen: for what is heavy and may wait. */
export const near = (el: Element, on: () => void) => {
	const seen = new IntersectionObserver(
		(all) => {
			if (!all.some((e) => e.isIntersecting)) return;
			seen.disconnect();
			on();
		},
		{ rootMargin: '900px 0px' },
	);
	seen.observe(el);
};

/** A run that is started by hand: `paint(t)` for t from 0 to `length`, then `end`; it sleeps when it is over or out of view. */
export const runner = (el: Element, paint: (t: number) => void, end: () => void = () => {}) => {
	let t = 0;
	let length = 0;
	let on = false;
	const wake = loop(el, (dt) => {
		if (!on) return false;
		t = Math.min(length, t + dt);
		paint(t);
		if (t >= length) {
			on = false;
			end();
		}
		return on;
	});
	return {
		start: (seconds: number) => {
			t = 0;
			length = seconds;
			on = true;
			paint(0);
			wake();
		},
		stop: () => void (on = false),
		busy: () => on,
	};
};
