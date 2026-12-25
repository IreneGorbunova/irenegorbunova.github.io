import { m } from '../parts';

/** A formula in a text of the data files: t`\\dfrac{m}{V}`, without doubled backslashes */
export const t = (s: TemplateStringsArray, ...v: (string | number)[]): string => m(String.raw(s, ...v));
/** a link to a chapter: «7-klass/davlenie/arhimedova-sila/#закон-архимеда» */
export const a = (to: string, name: string): string => `<a href="../../${to}">${name}</a>`;
/** «Дано» in a frame, one line for each quantity */
export const given = (find: string, ...lines: string[]): string => `<div class="og-given"><b>Дано:</b>${lines.map((l) => `<span>${l}</span>`).join('')}<span class="og-given__find">${find}</span></div>`;
/** the measurements of a dependence, a small table inside a written answer */
export const table = (head: string[], ...rows: string[][]): string =>
	`<table class="og-tab"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
