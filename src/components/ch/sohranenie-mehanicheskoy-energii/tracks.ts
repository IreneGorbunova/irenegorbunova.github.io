/**
 * The tracks of HillEnergyTask.astro (340 × 270): the shape of each one, its scale and the places of the marked points. Heights are in metres from the
 * zero level, which lies at y = GROUND.
 */
export const GROUND = 236;
export interface Track {
	/** px in a metre */
	k: number;
	/** the line of the rails, from the start to the end */
	pts: { x: number; y: number }[];
	/** the height at which the whole energy would be potential: E = mgH */
	H: number;
	/** the film goes this many times slower than the real motion */
	slow: number;
	/** px of the line before the place where the body starts */
	from?: number;
}
type Knot = [number, number]; // x, px; height, m
/** A line through the knots, horizontal in each of them. */
const height = (knots: Knot[], x: number) => {
	const i = Math.max(1, knots.findIndex(([kx]) => kx >= x));
	const [[x0, h0], [x1, h1]] = [knots[i - 1], knots[i]];
	return h0 + ((h1 - h0) * (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0)))) / 2;
};
const hills = (knots: Knot[], k: number) => {
	const [from, to] = [knots[0][0], knots.at(-1)![0]];
	return Array.from({ length: (to - from) * 2 + 1 }, (_, i) => from + i / 2).map((x) => ({ x, y: GROUND - k * height(knots, x) }));
};
/** the x of a height on the slope between two knots */
const slope = (knots: Knot[], i: number, h: number) => {
	const [[x0, h0], [x1, h1]] = [knots[i], knots[i + 1]];
	return x0 + ((x1 - x0) / Math.PI) * Math.acos(1 - (2 * (h - h0)) / (h1 - h0));
};
const point = (x: number, h: number, k: number) => ({ x, y: GROUND - k * h, h });

const speedK: Knot[] = [[14, 8], [122, 1.5], [186, 4], [250, 0], [342, 0]];
const coasterK: Knot[] = [[0, 9], [36, 9], [130, 1], [206, 4], [286, 0], [342, 0]];
const reachK: Knot[] = [[0, 2], [34, 2], [92, 0], [150, 4], [204, 1], [326, 9.6]];
const bowl = { x: 122, r: 104, h: 8 }; // half a pipe: the edge is 8 m above the bottom
const loop = { x: 196, r: 50 }; // 200 px in a metre: the loop is 50 cm high
const down: Knot[] = [[22, 0.9], [150, 0]];

export const tracks: Track[] = [
	{ k: 21, H: 8, slow: 1.4, pts: hills(speedK, 21) },
	{ k: 20, H: 9, slow: 1.4, pts: hills(coasterK, 20).filter((p) => p.x >= 36) },
	{
		k: bowl.r / bowl.h,
		H: 8,
		slow: 1.4,
		pts: Array.from({ length: 361 }, (_, i) => (Math.PI * i) / 360).map((a) => ({ x: bowl.x - bowl.r * Math.cos(a), y: GROUND - bowl.r + bowl.r * Math.sin(a) })),
	},
	{ k: 20, H: 7, slow: 1.4, from: 12, pts: hills(reachK, 20) },
	{
		k: 200,
		H: 0.9,
		slow: 4,
		pts: [
			...hills(down, 200),
			{ x: loop.x, y: GROUND },
			...Array.from({ length: 180 }, (_, i) => ((i + 1) * Math.PI) / 90).map((a) => ({ x: loop.x + loop.r * Math.sin(a), y: GROUND - loop.r + loop.r * Math.cos(a) })),
			{ x: 342, y: GROUND },
		],
	},
];
const inBowl = (h: number, side: number) => point(bowl.x + side * Math.sqrt(bowl.r ** 2 - (bowl.r - (h * bowl.r) / bowl.h) ** 2), h, bowl.r / bowl.h);
export const places = [
	{ a: point(slope(speedK, 0, 6.5), 6.5, 21), b: point(122, 1.5, 21), c: point(186, 4, 21), d: point(284, 0, 21) },
	{ a: point(36, 9, 20), b: point(130, 1, 20), c: point(206, 4, 20) },
	{ a: inBowl(6, -1), b: inBowl(2, 1), c: inBowl(4, -1), d: inBowl(6, 1) },
	{ a: point(150, 4, 20), b: point(slope(reachK, 4, 5), 5, 20), c: point(slope(reachK, 4, 7), 7, 20), d: point(slope(reachK, 4, 9), 9, 20) },
	{ a: point(22, 0.9, 200), b: point(loop.x, 0.5, 200), c: point(164, 0, 200), d: point(252, 0, 200) },
] as Record<string, { x: number; y: number; h: number }>[];

const G = 10;
/** The motion without friction: for equal steps of time the place on the line (px along it), until the end of the line or a stop and the way back. */
export const ride = ({ k, pts, H, slow, from = 0 }: Track) => {
	const way = [0];
	for (let i = 1; i < pts.length; i++) way.push(way[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
	const all = way.at(-1)!;
	const at = (s: number) => {
		let [lo, hi] = [0, way.length - 1];
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (way[m] <= s) lo = m;
			else hi = m;
		}
		const u = Math.min(1, Math.max(0, (s - way[lo]) / (way[hi] - way[lo] || 1)));
		const [p, q] = [pts[lo], pts[hi]];
		return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, turn: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI };
	};
	const DT = 1 / 120;
	const list = [from];
	let s = from;
	let dir = 1;
	for (let t = 0; t < 14; t += DT) {
		const h = (GROUND - at(s).y) / k;
		// a body that starts from rest at a flat place gets a slight push (0,5 м/с for a track in metres)
		const v = Math.max(Math.sqrt(2 * G * Math.max(0, H - h)), 0.06 * Math.sqrt(2 * G * H));
		const next = s + (dir * v * k * DT) / slow;
		if (next >= all) {
			if ((GROUND - pts.at(-1)!.y) / k < H - 0.2) break; // the track ends below: the body leaves the picture
			dir = -1;
		} else if (next <= from) break;
		else if ((GROUND - at(next).y) / k > H && s > all / 2 && dir > 0) dir = -1; // it stops here and rolls back
		else s = next;
		list.push(s);
	}
	return { end: list.length * DT, at: (t: number) => at(list[Math.min(list.length - 1, Math.max(0, Math.floor(t / DT)))]) };
};
