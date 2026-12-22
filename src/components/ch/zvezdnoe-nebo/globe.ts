/**
 * The turning globe of UsesPicture and SpacePicture on a canvas: parallel projection, land and sea from the mask of solnechnaya-sistema/origin/land.ts
 * (Natural Earth 1:110m, 256 × 128 cells, public domain), darker toward the edge. The colors are the same in both themes.
 */
import { LAND } from '../solnechnaya-sistema/origin/land';

const RAD = Math.PI / 180;
const [TW, TH] = [256, 128];
let mask: Uint8Array | null = null;
const land = () => {
	if (mask) return mask;
	const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
	mask = new Uint8Array(TW * TH);
	let at = 0;
	for (let i = 0; i < LAND.length; i += 2) {
		const n = A.indexOf(LAND[i]) * 64 + A.indexOf(LAND[i + 1]);
		if ((i / 2) % 2) mask.fill(1, at, at + n);
		at += n;
	}
	return mask;
};
/** The point (lat, lon) on the unit disc of the globe whose middle is (lat0, lon0): x right, y up, z to the viewer. */
export const onGlobe = (lat: number, lon: number, lat0: number, lon0: number) => {
	const [f, l, f0] = [lat * RAD, (lon - lon0) * RAD, lat0 * RAD];
	return {
		x: Math.cos(f) * Math.sin(l),
		y: Math.sin(f) * Math.cos(f0) - Math.cos(f) * Math.sin(f0) * Math.cos(l),
		z: Math.sin(f) * Math.sin(f0) + Math.cos(f) * Math.cos(f0) * Math.cos(l),
	};
};
/** Fills the canvas with the globe; `night` darkens it. */
export const paintGlobe = (canvas: HTMLCanvasElement, lat0: number, lon0: number, night = 1) => {
	const m = land();
	const N = canvas.width;
	const ctx = canvas.getContext('2d')!;
	const img = ctx.createImageData(N, N);
	const [s0, c0] = [Math.sin(lat0 * RAD), Math.cos(lat0 * RAD)];
	for (let j = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			const [x, y] = [((i + 0.5) / N) * 2 - 1, 1 - ((j + 0.5) / N) * 2];
			const r2 = x * x + y * y;
			if (r2 > 1) continue;
			const z = Math.sqrt(1 - r2);
			const lat = Math.asin(y * c0 + z * s0);
			const lon = Math.atan2(x, z * c0 - y * s0) + lon0 * RAD;
			const u = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1;
			const v = Math.min(TH - 1, Math.floor((0.5 - lat / Math.PI) * TH));
			const dry = m[v * TW + Math.floor(u * TW)];
			const k = (0.45 + 0.55 * z) * night;
			const c = dry ? [134, 168, 116] : [58, 118, 178];
			img.data.set([c[0] * k, c[1] * k, c[2] * k, 255 * Math.min(1, (1 - Math.sqrt(r2)) * N * 0.5)], 4 * (j * N + i));
		}
	ctx.putImageData(img, 0, 0);
};
