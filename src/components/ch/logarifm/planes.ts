/** The axes of the graphs of this chapter. A logarithmic axis is an ordinary one for lg of the value, with the value itself written at it. */
import type { Axis, PlaneSpec, Pt } from '../../math/plane';
import { STEPS, type Growth } from './growth';

export const growthSpec = (g: Growth): PlaneSpec => ({
	box: [44, 32, 268, 222],
	x: { max: STEPS, step: 1, letter: 'n' },
	y: { max: g.max, step: g.step, every: g.max > 200 ? 2 : 1, letter: 'y' },
});

/** An axis from 10^from to 10^to. */
export const lgAxis = (from: number, to: number, axis: Pick<Axis, 'letter' | 'sub' | 'unit'>): Axis => ({
	min: from,
	max: to,
	step: 1,
	names: Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), powerText(from + i)])),
	...axis,
});
/** 1000 → «1000», 10 000 → «10 000», 0,01 → «0,01» */
export const powerText = (n: number): string => (n < 0 ? `0,${'0'.repeat(-n - 1)}1` : n < 4 ? String(10 ** n) : String(10 ** n).replace(/\B(?=(\d{3})+$)/g, ' '));
/** The points of a line for a vertical logarithmic axis. */
export const lgPoints = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x, Math.log10(y)]);
/** The places of 2 … 9 inside every power of ten, as lg. */
export const lgBetween = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, d) => [2, 3, 4, 5, 6, 7, 8, 9].map((m) => from + d + Math.log10(m))).flat();
/** The share of successes against the number of throws, 1 … 10 000. */
export const coinSpec: PlaneSpec = {
	box: [44, 72, 268, 192],
	foot: true,
	x: lgAxis(0, 4, { letter: 'n' }),
	y: { max: 1, step: 0.1, every: 2, letter: 'доля' },
};
