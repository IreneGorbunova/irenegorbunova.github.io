/** The folded sheet of LogIntro.astro, seen from the front, a little from above and from the right: SVG markup of one moment. Lengths in мм. */
type P3 = [number, number, number]; // to the right, away from the viewer, up
type P2 = [number, number];
export const FOLDS = 7;
const SIDE = 160;
const THICK = 0.1;
const DEPTH = 0.38; // a length away from the viewer goes this much to the right and up
const [MIDDLE, FLOOR] = [178, 176]; // px
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** slow at the beginning: the first folds hardly change the height */
const smooth = (x: number) => x * x * (3 - 2 * x);

/** After n folds: the length, the depth and the height of the pile. The first fold halves the length, the second one the depth, and so on. */
const size = (n: number): P3 => [SIDE / 2 ** Math.ceil(n / 2), SIDE / 2 ** Math.floor(n / 2), THICK * 2 ** n];

/** The six faces of a box as indices of its corners (bit 0 right, bit 1 back, bit 2 top), counterclockwise seen from outside, and their lightness. */
const FACES: [number, number, number, number, number][] = [
	[0, 1, 5, 4, 84], [1, 3, 7, 5, 74], [3, 2, 6, 7, 70], [2, 0, 4, 6, 78], [4, 5, 7, 6, 93], [2, 3, 1, 0, 88],
];
const f = (v: number) => v.toFixed(1);
/** A box from its corners on the screen: only the faces turned to the viewer. */
const solid = (c: P2[]): string =>
	FACES.map(([a, b, d, e, light]) => {
		const q = [c[a], c[b], c[d], c[e]];
		const area = q.reduce((s, [x, y], i) => s + x * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * y, 0);
		return area < 0 ? `<path class="li-face" fill="hsl(45 40% ${light}%)" d="M${q.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z"/>` : '';
	}).join('');

/** n folds are finished, the next one is done by the part u (0 … 1). */
export const drawing = (n: number, u: number) => {
	const [l0, w0, h] = size(n);
	const [l1, w1] = size(Math.min(FOLDS, n + 1));
	const along = n % 2 === 0; // the right half goes over the left one, else the back half over the front one
	const [l, w] = u > 0 ? [l1, w1] : [l0, w0];
	const k = 1.1 * (5 / 1.1) ** smooth((n + u) / FOLDS);
	const [cl, cw] = [mix(l0, l1, u), mix(w0, w1, u)];
	const x0 = MIDDLE - k * (cl / 2 + (DEPTH * cw) / 2);
	const on = ([x, y, z]: P3): P2 => [x0 + k * (x + DEPTH * y), FLOOR - k * (z + DEPTH * y)];
	const corners = (at: (p: P3) => P3, size3: P3) => Array.from({ length: 8 }, (_, i) => on(at([i & 1 ? size3[0] : 0, i & 2 ? size3[1] : 0, i & 4 ? size3[2] : 0])));
	const base = solid(corners((p) => p, [l, w, h]));
	// the half that turns over the upper edge of the fold: at the angle 0 it lies beside the other half, at 180° on it
	const a = Math.PI * u;
	const turn = (far: number, up: number): P2 => [far * Math.cos(a) - (up - h) * Math.sin(a), h + far * Math.sin(a) + (up - h) * Math.cos(a)];
	const flap =
		u > 0
			? solid(
					corners(
						([x, y, z]) => {
							const [far, up] = turn(along ? x : y, z);
							return along ? [l + far, y, up] : [x, w + far, up];
						},
						[l, w, h],
					),
				)
			: '';
	const lines = Math.min(9, Math.floor((k * h) / 5));
	const [left, right] = [on([0, 0, 0]), on([l, 0, 0])];
	const layers = Array.from({ length: lines }, (_, i) => `M${f(left[0])} ${f(FLOOR - (k * h * (i + 1)) / (lines + 1))}H${f(right[0])}`).join('');
	const rx = Math.max(48, left[0] - 16);
	return {
		// the back half, still behind the front one, is drawn first
		solids: (!along && u < 0.5 ? flap + base : base + flap) + `<path class="li-layers" d="${layers}"/>`,
		rule: { x: rx, y: FLOOR - 5 * k + 5, path: `M${f(rx - 4)} ${FLOOR}h8m-4 0V${f(FLOOR - 10 * k)}m-4 0h8` },
	};
};
