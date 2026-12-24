/** The axes of WaveLab and the dashed graphs that have to be covered. Every one can be made with the steps of its sliders. */
import type { PlaneSpec } from '../../math/plane';
import type { Wave } from './wave';

export const SPEC: PlaneSpec = {
	box: [40, 34, 268, 208],
	foot: true,
	x: { max: 4.5, step: 0.5, every: 2, letter: 't', unit: 'с' },
	y: { min: -6.5, max: 6.5, step: 1, every: 2, letter: 'x', unit: 'см' },
};
/** The graphs end here, before the name of the axis. */
export const END = 4;
export const TARGETS: Wave[] = [
	{ A: 5, w: 0.5 * Math.PI }, // T = 4 с
	{ A: 2, w: 2 * Math.PI }, // T = 1 с
	{ A: 4, w: Math.PI, f0: Math.PI / 2 }, // starts at the edge
	{ A: 3, w: 0.5 * Math.PI, f0: -Math.PI / 2 }, // starts at the other edge
];
