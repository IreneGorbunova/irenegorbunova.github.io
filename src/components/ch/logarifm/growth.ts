/** Two ways to change, step after step, for GrowLab.astro: by the same number (add) and by the same factor (times). Both have the same first step. */
export interface Growth {
	button: string;
	/** the value before the first step */
	from: number;
	/** the factor as a number and as TeX */
	q: number;
	qTex: string;
	/** the change of the other quantity in one step: from · (q − 1) */
	d: number;
	max: number;
	step: number;
}
export const STEPS = 6;
export const GROWTHS: Growth[] = [
	{ button: '× 2', from: 10, q: 2, qTex: '2', d: 10, max: 700, step: 100 },
	{ button: '× 1,5', from: 10, q: 1.5, qTex: '1{,}5', d: 5, max: 120, step: 20 },
	{ button: '× ½', from: 640, q: 0.5, qTex: '\\left(\\tfrac12\\right)', d: -320, max: 700, step: 100 },
];
export const times = (g: Growth, n: number) => g.from * g.q ** n;
/** What is taken away in equal parts ends at zero. */
export const add = (g: Growth, n: number) => Math.max(0, g.from + g.d * n);
