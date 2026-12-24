/** Two bodies on one road: a bus from the town, x₁ = υ₁t, and a tractor that is 30 km away from it, x₂ = 30 + υ₂t (км, ч, км/ч). */
import type { PlaneSpec } from '../../math/plane';

export const START = 30;
export const BUS = { min: 20, max: 60, step: 10, from: 50 };
export const TRACTOR = { min: -10, max: 30, step: 10, from: -10 };
/** ч: the time that the slider and the graphs cover; the name of the axis stands in the free place after it */
export const LAST = 2;
export const spec: PlaneSpec = {
	box: [44, 104, 268, 236],
	x: { max: 2.5, step: 0.25, every: 2, letter: 't', unit: 'ч' },
	y: { max: 80, step: 10, every: 2, letter: 'x', unit: 'км' },
};
/** the road of the drawing: px of its beginning, px for 1 км, y of its surface */
export const ROAD = { x: 44, scale: 3.35, y: 58 };

export const busAt = (v1: number, t: number) => v1 * t;
export const tractorAt = (v2: number, t: number) => START + v2 * t;
/** The moment when both are at one place; null for equal speeds, negative when that would have been before the start. */
export const meeting = (v1: number, v2: number): number | null => (v1 === v2 ? null : START / (v1 - v2));
