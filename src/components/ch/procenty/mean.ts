/** Five results of a measurement on a ruler (MeanLab). The mean is the point where the ruler with five equal balls is in balance. */
export const RULER = { min: 2, max: 4, x: 30, w: 280, y: 122, thick: 22 };
export const RESULTS = [2.8, 3.0, 3.1, 3.2, 3.4];
export const SUPPORT = { start: 2.4, step: 0.02 }; // the mean of five tenths is a multiple of 0,02
export const X = (t: number) => RULER.x + ((t - RULER.min) / (RULER.max - RULER.min)) * RULER.w;
export const T = (x: number) => RULER.min + ((x - RULER.x) / RULER.w) * (RULER.max - RULER.min);
export const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
/** The tilt in degrees, clockwise: it grows with the distance between the mean and the support, 7° at most (the end of the ruler stays over the table). */
export const tilt = (list: number[], support: number) => {
	const d = mean(list) - support;
	return Math.abs(d) < 1e-6 ? 0 : 7 * Math.tanh(d / 0.12);
};
/** The height of every ball in the pile over its mark: equal results lie one on another. */
export const levels = (list: number[]) => list.map((t, i) => list.slice(0, i).filter((o) => Math.abs(o - t) < 1e-6).length);
