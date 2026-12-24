/** Geometry of the opening scenes (px of the drawings, seconds). */

/** The pizzas: px per centimeter; a circle on the table is drawn as an ellipse `FLAT` as high as wide. */
export const PIZZA = { k: 3.2, flat: 0.36, big: 40, small: 25, slice: 2.2 };
const { k, flat } = PIZZA;
const f = (v: number) => v.toFixed(1);
/** The places of the slices of sausage (radius 2,2 см), as many per cm² on every pizza: 12 on the big one, 5 on a small one. */
export const slices = (d: number): string => {
	const rings: [number, number][] = d === PIZZA.big ? [[3, 0.3], [9, 0.72]] : [[5, 0.58]]; // how many, at which part of the radius
	const r = PIZZA.slice * k;
	return rings
		.flatMap(([n, part], ring) => Array.from({ length: n }, (_, i) => [part * (d / 2) * k, ((i + 0.35 * (ring + 1)) * 2 * Math.PI) / n]))
		.map(([R, a]) => `M${f(R * Math.cos(a) - r)} ${f(R * Math.sin(a) * flat)}a${f(r)} ${f(r * flat)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r * flat)} 0 1 0 ${f(-2 * r)} 0`)
		.join('');
};

/** The balance: the pivot, half the beam, the pans under its ends. */
export const BEAM = { x: 180, y: 34, half: 88, drop: 106, max: 11 };
export const SCALES_TIME = 6;
/** The tilt of the beam, degrees; the pizzas lie on the pans at 1,2 s, then the beam swings and comes to rest. */
export const tilt = (t: number): number => {
	const u = Math.max(0, t - 1.3);
	return BEAM.max * (1 - Math.exp(-1.1 * u) * (Math.cos(3.4 * u) + (1.1 / 3.4) * Math.sin(3.4 * u)));
};

/** The evening: 20 px per meter; every thing stands on its own line of the ground. */
export const SUN = { from: 45, to: 20, time: 7 }; // the height of the Sun above the horizon, degrees
export const TREE = { x: 74, y: 152, trunk: 34, crown: 60, r: 30 };
export const LAMP = { x: 96, y: 184, h: 60, head: 6 };
export const POST = { x: 116, y: 216, h: 24, w: 7 };
const DEPTH = 0.3; // the depth of the ground in the drawing
/** The shadows of a round crown, a lamp and a post, as paths on the ground. The shadow of a point at the height z falls z·ctg away. */
export const shadows = (deg: number) => {
	const a = (deg * Math.PI) / 180;
	const c = 1 / Math.tan(a);
	const oval = (x: number, y: number, r: number) => {
		const rx = r / Math.sin(a);
		return `M${f(x - rx)} ${y}a${f(rx)} ${f(r * DEPTH)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(r * DEPTH)} 0 1 0 ${f(-2 * rx)} 0`;
	};
	const strip = (x: number, y: number, h: number, w: number) => `M${x} ${f(y - w / 2)}H${f(x + h * c)}V${f(y + w / 2)}H${x}Z`;
	return {
		tree: strip(TREE.x, TREE.y, TREE.crown, 4) + oval(TREE.x + TREE.crown * c, TREE.y, TREE.r),
		lamp: strip(LAMP.x, LAMP.y, LAMP.h - LAMP.head, 2) + oval(LAMP.x + (LAMP.h - LAMP.head) * c, LAMP.y, LAMP.head),
		post: strip(POST.x, POST.y, POST.h, POST.w * 0.6),
	};
};
