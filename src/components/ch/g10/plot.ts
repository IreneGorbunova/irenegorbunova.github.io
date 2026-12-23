/** The data of SignedPlot.astro: where a value stands in the drawing, for the graph itself and for the things laid over it (Item.astro). */
export type Pt = [number, number];
export type Color = 'blue' | 'gold' | 'green' | 'red' | 'violet';
export interface Axis {
	min?: number;
	max: number;
	step?: number;
	every?: number;
}
export type Mark = { when: string; color?: Color } & (
	| { kind: 'area' | 'line' | 'dash'; pts: Pt[] }
	| { kind: 'drop' | 'dot'; at: Pt }
	| { kind: 'text'; at: Pt; text: string; anchor?: 'start' | 'middle' | 'end' }
);
export const scale = ({ plot: [px, py, pw, ph], x, y }: { plot: [number, number, number, number]; x: Axis; y: Axis }) => {
	const { min = 0, max } = y;
	return { X: (t: number) => px + (pw * t) / x.max, Y: (v: number) => py + ph - (ph * (v - min)) / (max - min) };
};
/** Points of a smooth line between two moments. */
export const curve = (from: number, to: number, f: (t: number) => number, n = 40): Pt[] =>
	Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n).map((t) => [t, f(t)]);
