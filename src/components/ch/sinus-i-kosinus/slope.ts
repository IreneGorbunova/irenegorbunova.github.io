/** The drawing of SlopeLab (px) and the weight of its crate, Н. `crate`: the distance of the crate from the hinge of the board. */
import type { Pt } from '../../math/plane';

export const VIEW = { w: 340, h: 310, pivot: [66, 214] as Pt, board: 192, crate: 132 };
export const WEIGHT = 100;
export const PX = 0.8; // px per newton

/** The place of the name of mg from the tip of its arrow: under it; beside it where a steep board would cross the name. */
export const weightName = (alpha: number): Pt => (alpha < 65 ? [0, 25] : alpha < 78 ? [26, 6] : [-24 - 40 * Math.sin((alpha * Math.PI) / 90), 4]);

/**
 * The angle of the board marked once more at the middle of the crate, null at 0° and 90°: its arc of the radius `r` from the direction `from` to `to`, the direction `dir`
 * and the length `side` of the arrow that bounds it beside mg, and the place of its letter (a distance and a direction). The letter keeps clear of the arrows, of the dashed
 * frame, of the crate and of the board, whose upper edge lies 15 px from the middle of the crate and whose lower one 21 px.
 */
export const sameAngle = (alpha: number, plumb: boolean): { r: number; from: number; to: number; dir: number; side: number; name: [number, number] } | null => {
	const angle = plumb ? 90 - alpha : alpha;
	if (angle <= 0 || angle >= 90) return null;
	const half = (angle / 2) * (Math.PI / 180);
	const side = WEIGHT * PX * Math.cos(2 * half);
	if (plumb) {
		const dir = alpha + 180;
		// a wide angle: on its middle line under the board; a narrower one: before its arc, over the arrow along the board
		const name: [number, number] = angle >= 62 ? [31 / Math.sin(half), dir + angle / 2] : [41, dir - 21];
		return { r: 30, from: dir, to: 270, dir, side, name };
	}
	const dir = 270 + alpha;
	if (angle < 23) return { r: 30, from: 270, to: dir, dir, side, name: [40, dir + 24] };
	let far = Math.max(42, 10 / Math.sin(half));
	if (Math.abs(far * Math.cos(half) - side) < 9) far = (side + 10) / Math.cos(half); // not on the frame, which crosses this side at its tip
	return { r: 30, from: 270, to: dir, dir, side, name: [far, 270 + angle / 2] };
};
