/**
 * The measurements of FitLab: the current through a resistor (А) and the voltage on it (В), read off with the errors ±0,02 А and ±0,2 В.
 * Resistors of 8 Ом and 5 Ом; in the third set the voltmeter was read wrong once (1,9 В at 0,4 А).
 */
import type { PlaneSpec, Pt } from '../../math/plane';

export interface FitCase {
	button: string;
	points: Pt[];
	/** the number of the point that was read wrong */
	slip?: number;
}
export const ERROR: Pt = [0.02, 0.2];
export const spec: PlaneSpec = {
	box: [44, 32, 268, 204],
	x: { max: 0.7, step: 0.05, every: 2, letter: 'I', unit: 'А' },
	y: { max: 6, step: 0.5, every: 2, letter: 'U', unit: 'В' },
};
/** the two ends of the ruler */
export const ENDS: [number, number] = [0.05, 0.65];
export const FITS: FitCase[] = [
	{ button: 'Опыт 1', points: [[0.1, 0.9], [0.2, 1.5], [0.3, 2.6], [0.4, 3.1], [0.5, 4.1], [0.6, 4.7]] },
	{ button: 'Опыт 2', points: [[0.1, 0.6], [0.2, 0.9], [0.3, 1.6], [0.4, 1.9], [0.5, 2.6], [0.6, 2.9]] },
	{ button: 'Опыт с промахом', points: [[0.1, 0.7], [0.2, 1.7], [0.3, 2.3], [0.4, 1.9], [0.5, 4.1], [0.6, 4.7]], slip: 3 },
];

export interface Line {
	k: number;
	b: number;
}
/** The line with the smallest sum of squares of the vertical distances to the points; the wrong point is left out. */
export const bestLine = ({ points, slip }: FitCase): Line => {
	const good = points.filter((_, i) => i !== slip);
	const mean = (j: 0 | 1) => good.reduce((s, q) => s + q[j], 0) / good.length;
	const [mx, my] = [mean(0), mean(1)];
	const k = good.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / good.reduce((s, [x]) => s + (x - mx) ** 2, 0);
	return { k, b: my - k * mx };
};
/**
 * Where the points stand: above the line, below it, and how many crosses the line goes through. A cross is two bars: the line meets it when it passes the point
 * within ΔU up and down or within ΔI to the sides (that is |k|·ΔI up and down); 0,02 В more is the thickness of the drawn line.
 */
export const judge = (points: Pt[], { k, b }: Line) => {
	const off = points.map(([x, y]) => y - (k * x + b));
	return {
		above: off.filter((d) => d > 0.02).length,
		below: off.filter((d) => d < -0.02).length,
		crossed: off.filter((d) => Math.abs(d) <= Math.max(ERROR[1], Math.abs(k) * ERROR[0]) + 0.02).length,
	};
};
