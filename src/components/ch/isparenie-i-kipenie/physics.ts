/**
 * Physics and formatting helpers for the chapter «Испарение и конденсация. Кипение».
 * Saturated vapour pressure from the Buck equation (fits steam tables to 0,1–0,3 %); saturated vapour density
 * from a table (below).
 */
import katex from 'katex';
import { RHO0, T_MIN } from '../vlazhnost/data';

/** Saturated vapour pressure of water, kPa, at t °C (Buck 1996: 0,1 % from 0 to 100 °C, 0,3 % at 120 °C). */
export const pSatWater = (t: number) => 0.61121 * Math.exp((18.678 - t / 234.5) * (t / (257.14 + t)));

/**
 * Table of the density of saturated water vapour ρ₀, g/m³, at whole degrees from 0 to 125 °C.
 * 0–30 °C: the chapter table of «Влажность воздуха» (vlazhnost/data.ts, the same numbers the pupil sees there);
 * 31–125 °C: IAPWS (1992) «Revised Supplementary Release on Saturation Properties of Ordinary Water Substance»,
 * saturated-vapour density ρ″ (0,1 g/m³ below 100 g/m³, then whole grams). At 30 °C the school table has 30,3, IAPWS 30,4.
 */
const RHO_SAT_HOT = [
	32.1, 33.9, 35.7, 37.7, 39.7, 41.8, 44.0, 46.3, 48.7, 51.2, 53.9, 56.6, 59.5, 62.5, 65.6, 68.8, 72.2, 75.7, 79.3,
	83.2, 87.1, 91.2, 95.5, 99.9, 105, 109, 114, 120, 125, 130, 136, 142, 148, 155, 161, 168, 175, 183, 191, 198, 207,
	215, 224, 233, 242, 252, 262, 272, 283, 294, 305, 317, 329, 341, 354, 367, 381, 395, 409, 424, 439, 455, 471, 488,
	505, 522, 541, 559, 578, 598, 618, 639, 660, 682, 705, 728, 752, 776, 801, 827, 853, 880, 908, 936, 965, 995, 1026,
	1057, 1089, 1122, 1156, 1190, 1225, 1262, 1298,
];
export const RHO_SAT_TABLE: number[] = [...RHO0.slice(-T_MIN, -T_MIN + 31), ...RHO_SAT_HOT];

/** Saturated-vapour density ρ₀ in g/m³ at t °C: read off the table, linear between whole degrees. */
export const rhoSatTable = (t: number) => {
	const x = Math.min(Math.max(t, 0), RHO_SAT_TABLE.length - 1);
	const i = Math.min(Math.floor(x), RHO_SAT_TABLE.length - 2);
	return RHO_SAT_TABLE[i] + (RHO_SAT_TABLE[i + 1] - RHO_SAT_TABLE[i]) * (x - i);
};

/** The same in kg/m³ (the model works in SI), so the model's saturated vapour equals the table value shown. */
export const rhoSatWater = (t: number) => rhoSatTable(t) / 1000;

/** Boiling temperature of water, °C, at pressure p (kPa): the t where p_sat(t) = p. */
export const tBoilWater = (p: number) => {
	let lo = 0;
	let hi = 200;
	for (let i = 0; i < 50; i++) {
		const m = (lo + hi) / 2;
		if (pSatWater(m) < p) lo = m;
		else hi = m;
	}
	return (lo + hi) / 2;
};

/** Pressure of the standard atmosphere, kPa, at altitude h (m), and its inverse. */
export const pAtAltitude = (h: number) => 101.325 * (1 - 2.25577e-5 * h) ** 5.25588;
export const altitudeAtP = (p: number) => (1 - (p / 101.325) ** (1 / 5.25588)) / 2.25577e-5;

/** Rounds to `digits` decimals and drops trailing zeros: 0.5 → «0,5», 2 → «2». */
export const ru = (v: number, digits = 1) =>
	(Math.round(v * 10 ** digits) / 10 ** digits).toLocaleString('ru-RU', {
		maximumFractionDigits: digits,
		useGrouping: false,
	});

/** Number with thin-space thousands groups for TeX: 460000 → «460\,000». */
export const texNum = (v: number, digits = 1) => {
	const s = (Math.round(v * 10 ** digits) / 10 ** digits).toLocaleString('ru-RU', {
		maximumFractionDigits: digits,
		useGrouping: true,
	});
	return s.replace(',', '{,}').replace(/\s/g, '\\,');
};

/** Number with grouped thousands for plain text: 460000 → «460 000». */
export const txtNum = (v: number, digits = 1) =>
	(Math.round(v * 10 ** digits) / 10 ** digits).toLocaleString('ru-RU', {
		maximumFractionDigits: digits,
		useGrouping: true,
	});

/** True when rounding to `digits` decimals changes the value. */
export const isRounded = (v: number, digits = 1) =>
	Math.abs(Math.round(v * 10 ** digits) / 10 ** digits - v) > 1e-9;

export const renderTex = (el: HTMLElement, src: string, display = true) =>
	katex.render(src, el, {
		displayMode: display,
		throwOnError: false,
		strict: 'ignore',
		trust: (ctx) => ctx.command === '\\htmlClass',
	});

/** Coloured piece of a formula (class .ik-<kind>). */
export const hc = (kind: string, body: string) => `\\htmlClass{ik-${kind}}{${body}}`;

/** Reads a CSS colour variable from an element (for canvas drawing). */
export const cssVar = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

/** Calls `fn` whenever the site theme changes (Starlight sets data-theme on <html>). */
export const onThemeChange = (fn: () => void) => {
	new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', fn);
};

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
