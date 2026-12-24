/** The bouncing ball of the opening scene: metres and seconds; the drawing has 105 px for 1 m, the floor is at y = 222. */
const G = 9.8;
export const SCENE = { x: 14, width: 256, floor: 222, scale: 105, eyes: 1.08 };
/** the heights of three bounces: each is 0,77 of the one before */
const PEAKS = [1.617, 1.245, 0.959];

const times = PEAKS.map((h) => 2 * Math.sqrt((2 * h) / G));
const starts = times.map((_, i) => times.slice(0, i).reduce((s, t) => s + t, 0));
/** s from the first touch of the floor to the last one */
export const TOTAL = times.reduce((s, t) => s + t, 0);
/** The height of the ball above the floor at the time t. */
export const height = (t: number): number => {
	const i = Math.max(0, starts.findLastIndex((s) => t >= s));
	const u = Math.min(times[i], Math.max(0, t - starts[i]));
	return (G * u * (times[i] - u)) / 2;
};
export const place = (t: number): [number, number] => [SCENE.x + (SCENE.width * t) / TOTAL, SCENE.floor - SCENE.scale * height(t)];
/** The moments when the ball is at the level of the eyes: two for each of the first two bounces, none for the third. */
export const PASSES = PEAKS.flatMap((h, i) => {
	const half = (2 * (h - SCENE.eyes)) / G;
	return half < 0 ? [] : [-1, 1].map((s) => starts[i] + times[i] / 2 + s * Math.sqrt(half));
});
