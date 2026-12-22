/**
 * Coastlines as smooth closed outlines, from the land mask of origin/land.ts (Natural Earth 1:110m, 256 × 128 cells, public domain): the mask is blurred over
 * neighboring cells and its level 0,5 is traced by marching squares. Points are [longitude, latitude] in degrees; islands smaller than one cell are left out.
 */
import { LAND } from './origin/land';

const [W, H] = [256, 128];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const mask = () => {
	const m = new Float32Array(W * H);
	let at = 0;
	for (let i = 0; i < LAND.length; i += 2) {
		const n = ABC.indexOf(LAND[i]) * 64 + ABC.indexOf(LAND[i + 1]);
		if ((i / 2) % 2) m.fill(1, at, at + n);
		at += n;
	}
	return m;
};
let cache: [number, number][][] | null = null;
/** Rings around the land (water inside it gives rings of its own: fill with the rule evenodd). */
export const coast = () => {
	if (cache) return cache;
	const m = mask();
	// a frame of water, so every ring closes; the longitude is not joined over 180°
	const [w, h] = [W + 2, H + 2];
	const f = new Float32Array(w * h);
	const get = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : m[y * W + x]);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f[(y + 1) * w + x + 1] = (4 * get(x, y) + get(x - 1, y) + get(x + 1, y) + get(x, y - 1) + get(x, y + 1)) / 8 - 0.499;
	for (let x = 0; x < w; x++) f[x] = f[(h - 1) * w + x] = -0.499;
	for (let y = 0; y < h; y++) f[y * w] = f[y * w + w - 1] = -0.499;
	// an edge of the grid between two cells is named by its first cell and its direction (0 right, 1 down)
	const point = (e: number): [number, number] => {
		const [c, d] = [e >> 1, e & 1];
		const o = c + (d ? w : 1);
		const t = f[c] / (f[c] - f[o]);
		const [x, y] = [(c % w) + (d ? 0 : t), Math.floor(c / w) + (d ? t : 0)];
		return [((x - 0.5) / W) * 360 - 180, 90 - ((y - 0.5) / H) * 180];
	};
	const next = new Map<number, number[]>();
	const join = (a: number, b: number) => {
		for (const [p, q] of [[a, b], [b, a]]) next.set(p, [...(next.get(p) ?? []), q]);
	};
	for (let y = 0; y < h - 1; y++)
		for (let x = 0; x < w - 1; x++) {
			const c = y * w + x;
			const [a, b, d, e] = [f[c] > 0, f[c + 1] > 0, f[c + w + 1] > 0, f[c + w] > 0];
			const [top, right, bottom, left] = [c * 2, (c + 1) * 2 + 1, (c + w) * 2, c * 2 + 1];
			const cut = [a !== b && top, b !== d && right, d !== e && bottom, e !== a && left].filter((v) => v !== false) as number[];
			if (cut.length === 2) join(cut[0], cut[1]);
			else if (cut.length === 4) {
				// two corners of land touch: they stay apart
				if (a) (join(top, left), join(right, bottom));
				else (join(top, right), join(left, bottom));
			}
		}
	const rings: [number, number][][] = [];
	const seen = new Set<number>();
	for (const s of next.keys()) {
		if (seen.has(s)) continue;
		const ring: [number, number][] = [];
		let [at, from]: [number | undefined, number] = [s, -1];
		while (at !== undefined && !seen.has(at)) {
			seen.add(at);
			ring.push(point(at));
			const go: number | undefined = next.get(at)!.find((q) => q !== from && !seen.has(q));
			[from, at] = [at, go];
		}
		if (ring.length > 5) rings.push(ring);
	}
	return (cache = rings);
};
