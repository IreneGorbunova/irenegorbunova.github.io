/**
 * What the five interactive tasks of «Газовые законы» share (StateTask, IsothermTask, IsobarTask, IsochorTask, DensityTask); the small graphs are in
 * GraphTile.astro, the look in GasTaskStyles.astro (class `gst` on every <svg>). Units everywhere: V in л, p in кПа, T in К.
 */
import { planeScale, type Axis, type PlaneSpec, type Pt } from '../../math/plane';

export const VIEW = '0 0 340 280';
/** A calculation or a value with its «=» stays on one line. */
export const nw = (text: string) => `<span class="nw">${text.replaceAll(' ', '&nbsp;')}</span>`;

const BOX: PlaneSpec['box'] = [48, 30, 264, 212];
export const volume = (max: number, step = 1, every = 1): Axis => ({ max, step, every, letter: 'V', unit: 'л' });
export const pressure = (max: number, step = 100, every = 1): Axis => ({ max, step, every, letter: 'p', unit: 'кПа' });
export const kelvins = (max: number, step = 100, every = 1): Axis => ({ max, step, every, letter: 'T', unit: 'К' });
export const graph = (x: Axis, y: Axis): PlaneSpec => ({ box: BOX, x, y });

const f = (v: number) => v.toFixed(1);
/** Where a state stands in the drawing. */
export const place = (spec: PlaneSpec, [x, y]: Pt) => {
	const { X, Y } = planeScale(spec);
	return { x: +f(X(x)), y: +f(Y(y)) };
};
/** The head of an arrow in the middle of a line drawn through these points of the drawing, pointing along it. */
export const headOn = (pts: Pt[], share = 0.5, size = 8): string => {
	const at = share * (pts.length - 1);
	const i = Math.min(Math.floor(at), pts.length - 2);
	const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
	const l = Math.hypot(x1 - x0, y1 - y0);
	const [u, v] = [(x1 - x0) / l, (y1 - y0) / l];
	const [x, y] = [x0 + (x1 - x0) * (at - i), y0 + (y1 - y0) * (at - i)];
	const p = (along: number, side: number) => `${f(x + u * along - v * side)} ${f(y + v * along + u * side)}`;
	return `M${p(size, 0)}L${p(-size * 0.6, size * 0.7)}L${p(-size * 0.6, -size * 0.7)}Z`;
};
/** The same on a graph, for points in the values of its axes. */
export const headOf = (spec: PlaneSpec, pts: Pt[], share?: number) =>
	headOn(
		pts.map((p) => place(spec, p)).map(({ x, y }) => [x, y]),
		share,
	);
