/**
 * The bodies of PotentialGraphTask.astro: the potential energy U(x) of each case through its nodes (they stand on the grid), the total
 * energy and the motion without friction. The pictures and the moving column read the same data.
 */
export type Pt = [number, number];
export interface Body {
	/** the grid: [from, to, step], numbers at every n-th line */
	x: [number, number, number, number];
	y: [number, number, number, number];
	unit: string;
	nodes: Pt[];
	/** straight pieces between the nodes, or a parabola through the second node */
	shape?: 'lines' | 'parabola';
	/** the total energy */
	E: number;
	/** the share of (E − U) that is υ²: 2/m in the units of the axes, with the scale of time of the picture in it */
	pace: number;
	/** where the body moves: its turning points, or the whole axis when it passes by */
	path: [number, number];
	passes?: boolean;
}

/** A smooth curve through the nodes without extremes between them (Fritsch – Carlson): the lowest and the highest points stay at nodes. */
const smooth = (p: Pt[]) => {
	const h = p.slice(1).map((q, i) => q[0] - p[i][0]);
	const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / h[i]);
	const m = p.map((_, i) => {
		if (i === 0) return d[0];
		if (i === p.length - 1) return d[i - 1];
		if (d[i - 1] * d[i] <= 0) return 0;
		const [a, b] = [2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]];
		return (a + b) / (a / d[i - 1] + b / d[i]);
	});
	return (x: number) => {
		const i = Math.max(0, Math.min(p.length - 2, p.findIndex((q) => x < q[0]) - 1));
		const k = x >= p[p.length - 1][0] ? p.length - 2 : i;
		const t = (x - p[k][0]) / h[k];
		const [t2, t3] = [t * t, t * t * t];
		return p[k][1] * (2 * t3 - 3 * t2 + 1) + m[k] * h[k] * (t3 - 2 * t2 + t) + p[k + 1][1] * (3 * t2 - 2 * t3) + m[k + 1] * h[k] * (t3 - t2);
	};
};
const lines = (p: Pt[]) => (x: number) => {
	const k = Math.max(0, p.slice(1).findIndex((q) => x <= q[0]));
	const [[x0, y0], [x1, y1]] = [p[k], p[k + 1]];
	return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
export const potential = (b: Body): ((x: number) => number) => {
	if (b.shape === 'lines') return lines(b.nodes);
	if (b.shape === 'parabola') return (x) => b.nodes[1][1] * (x / b.nodes[1][0]) ** 2;
	return smooth(b.nodes);
};

/** Where U = E between two points of the axis. */
export const crossing = (b: Body, from: number, to: number): number => {
	const U = potential(b);
	let [lo, hi] = [from, to];
	const up = U(to) > b.E;
	for (let i = 0; i < 50; i++) {
		const mid = (lo + hi) / 2;
		if (U(mid) > b.E === up) hi = mid;
		else lo = mid;
	}
	return (lo + hi) / 2;
};

/** x(t): there and back between the turning points, or along the whole axis again and again. */
export const motion = (b: Body): ((t: number) => number) => {
	const U = potential(b);
	const [a, z] = b.path;
	const N = 400;
	const at = (u: number) => (b.passes ? a + (z - a) * u : (a + z) / 2 - ((z - a) / 2) * Math.cos(Math.PI * u));
	const time = [0];
	for (let i = 0; i < N; i++) {
		const mid = at((i + 0.5) / N);
		time.push(time[i] + (at((i + 1) / N) - at(i / N)) / Math.sqrt(b.pace * Math.max(1e-6, b.E - U(mid))));
	}
	const T = time[N];
	return (t) => {
		const s = t % (b.passes ? T : 2 * T);
		const w = s <= T ? s : 2 * T - s;
		const i = Math.max(1, time.findIndex((v) => v >= w));
		return at((i - 1 + (w - time[i - 1]) / (time[i] - time[i - 1])) / N);
	};
};

const well: Body = {
	x: [0, 8, 1, 1],
	y: [0, 10, 1, 2],
	unit: 'м',
	nodes: [[0, 10], [1, 8], [2, 4], [3, 2], [4, 3], [5, 4.6], [6, 6.3], [7, 8], [8, 9.7]],
	E: 8,
	pace: 1.6,
	path: [1, 7],
};
/** 200 Н/м: 0,16 Дж at 4 см; 0,5 кг: υ = 0,8 м/с at x = 0, the period 0,31 с, shown 10 times slower. */
const spring: Body = {
	x: [-6, 6, 1, 2],
	y: [0, 0.36, 0.04, 2],
	unit: 'см',
	nodes: [[0, 0], [4, 0.16]],
	shape: 'parabola',
	E: 0.16,
	pace: 400,
	path: [-4, 4],
};
const barrier: Body = {
	x: [0, 10, 1, 1],
	y: [0, 10, 1, 2],
	unit: 'м',
	nodes: [[0, 9], [1, 4], [2, 1], [3, 3], [5, 8], [8, 2], [9, 4], [10, 9]],
	E: 6,
	pace: 1.6,
	path: [0, 0],
};
barrier.path = [crossing(barrier, 0, 1), crossing(barrier, 3, 5)];
const slopes: Body = {
	x: [0, 10, 1, 1],
	y: [0, 10, 1, 2],
	unit: 'м',
	nodes: [[0, 8], [2, 2], [6, 2], [10, 10]],
	shape: 'lines',
	E: 8,
	pace: 1.6,
	path: [0, 9],
};
/** 2 кг: 3 м/с at the start, 2 м/с over the top; real time. */
const hill: Body = {
	x: [0, 8, 1, 1],
	y: [0, 12, 1, 2],
	unit: 'м',
	nodes: [[0, 3], [1, 3.8], [4, 8], [7, 2], [8, 1.2]],
	E: 12,
	pace: 1,
	path: [0, 8],
	passes: true,
};
export const bodies = [well, spring, barrier, slopes, hill];

/** The plot of a case in its 340 × 270 picture: the spring keeps room for its load below. */
export const frame = (b: Body) => {
	const [L, R, T, B] = [36, 320, 34, b === spring ? 176 : 226];
	return {
		L, R, T, B,
		X: (v: number) => L + ((R - L) * (v - b.x[0])) / (b.x[1] - b.x[0]),
		Y: (v: number) => B - ((B - T) * v) / b.y[1],
	};
};
