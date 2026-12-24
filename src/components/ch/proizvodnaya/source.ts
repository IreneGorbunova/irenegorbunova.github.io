/** The useful power of a source with ℰ = 12 В against the current, for three internal resistances (Ом). */
import type { PlaneSpec } from '../../math/plane';

export const EMF = 12;
export const INNER = [1, 2, 3];
export const spec: PlaneSpec = {
	box: [44, 32, 268, 210],
	x: { max: 12, step: 1, every: 2, letter: 'I', unit: 'А' },
	y: { max: 40, step: 5, every: 2, letter: 'P', unit: 'Вт' },
};
export const power = (i: number, r: number) => EMF * i - r * i * i;
/** the derivative of the power with respect to the current, Вт/А */
export const powerRate = (i: number, r: number) => EMF - 2 * r * i;
/** the current of a short circuit */
export const limit = (r: number) => EMF / r;
