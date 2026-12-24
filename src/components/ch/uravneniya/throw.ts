/** A ball thrown up from the height of 1 м with g = 10 м/с²: y = 1 + υ₀t − 5t² (м, с). When is it at the height H? 5t² − υ₀t + (H − 1) = 0. */
import type { PlaneSpec } from '../../math/plane';

export const FROM = 1;
export const SPEEDS = [6, 8, 10, 12];
export const LEVEL = { max: 8.8, step: 0.2, from: 4.2 };
export const spec: PlaneSpec = {
	box: [66, 34, 250, 268],
	x: { min: -0.4, max: 3, step: 0.2, every: 5, letter: 't', unit: 'с' },
	y: { max: 9, step: 1, every: 2, letter: 'y', unit: 'м' },
};
export const height = (v0: number, t: number) => FROM + v0 * t - 5 * t * t;
/** D and the roots, the smaller one first; no roots for D < 0. A rounding error of a discriminant that is exactly zero is taken away. */
export const solve = (v0: number, level: number) => {
	const c = Math.round((level - FROM) * 1000) / 1000;
	const d = Math.round((v0 * v0 - 20 * c) * 1000) / 1000;
	return { c, d, roots: d < 0 ? [] : d === 0 ? [v0 / 10] : [(v0 - Math.sqrt(d)) / 10, (v0 + Math.sqrt(d)) / 10] };
};
