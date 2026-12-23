/**
 * The neutrino telescope Baikal-GVD for «Как это устроено». No DOM. Lengths in м, times in units of 1 м / c (3,34 нс).
 * A cluster: eight strings, one in the middle and seven 60 м away; on each 36 glass balls, 15 м apart, from 750 to 1275 м deep; the lake is 1366 м deep,
 * the clusters stand about 300 м apart (arXiv:2309.16310, arXiv:2211.09447).
 */
import { N } from '../premii/ice';

type V3 = [number, number, number];
const T = Math.sqrt(N * N - 1); // tg θ of the light cone, cos θ = 1/n
export const TOP = 750;
export const BALLS = 36;
export const STEP = 15;
export const FLOOR = 1366;
export const CLUSTERS = [-150, 150];
export const STRINGS: V3[] = CLUSTERS.flatMap((x) => [[x, 0, 0] as V3, ...Array.from({ length: 7 }, (_, i) => [x + 60 * Math.cos((i / 7) * 2 * Math.PI + 0.3), 60 * Math.sin((i / 7) * 2 * Math.PI + 0.3), 0] as V3)]);
/** When the light cone of a muon reaches a point: the muon passes `from` at the time 0 and flies along the unit vector `dir`. The third coordinate is the depth. */
export const lightAt = (p: V3, from: V3, dir: V3) => {
	const v = p.map((c, i) => c - from[i]);
	const l = v.reduce((s, c, i) => s + c * dir[i], 0);
	const d = Math.sqrt(Math.max(0, v.reduce((s, c) => s + c * c, 0) - l * l));
	return { t: l + d * T, d };
};
