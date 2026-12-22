/**
 * The graph υ_y(t) of the task «Прочитайте график» (UpGraphTask.astro): where a value stands in the drawing, and the motion that the graph
 * itself describes. VelocityGraph.astro draws it, upScenes.ts moves the body by the same numbers.
 */
export type Pt = [number, number];
export interface Axis {
	min?: number;
	max: number;
	step: number;
	every?: number;
}
export interface GraphData {
	x: Axis;
	y: Axis;
	/** the pieces of the line: (t, υ_y); between two pieces the velocity jumps */
	lines: Pt[][];
}
/** The graph takes the right part of a drawing 340 × 270, the column with the body the left one. */
export const BOX = { x0: 122, x1: 322, y0: 246, y1: 40 };
export const scale = (g: GraphData) => {
	const { min = 0, max } = g.y;
	return {
		X: (t: number) => BOX.x0 + ((BOX.x1 - BOX.x0) * t) / g.x.max,
		Y: (v: number) => BOX.y0 - ((BOX.y0 - BOX.y1) * (v - min)) / (max - min),
	};
};
/** The velocity at the time t and the height above the start: the area between the line and the axis of time. */
export const motion = (lines: Pt[][]) => {
	const end = lines.at(-1)!.at(-1)![0];
	return {
		end,
		at: (t: number) => {
			let y = 0;
			let v = lines[0][0][1];
			for (const [[t0, v0], [t1, v1]] of lines as [Pt, Pt][]) {
				if (t < t0) break;
				const u = Math.min(t, t1);
				v = v0 + ((v1 - v0) * (u - t0)) / (t1 - t0);
				y += ((v0 + v) / 2) * (u - t0);
			}
			return { v, y };
		},
	};
};
