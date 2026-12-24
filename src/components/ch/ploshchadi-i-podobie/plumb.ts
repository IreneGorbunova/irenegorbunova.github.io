/** The drawing of PlumbLab, px: the hinge and the length of the board, where the post stands on it, the height of the post and the length of the thread. */
import type { Pt } from '../../math/plane';
import { RAD, polar } from '../sinus-i-kosinus/geom';

export const VIEW = { w: 340, h: 290, hinge: [46, 246] as Pt, board: 250, foot: 150, post: 80, thread: 60 };
export const TILT = { min: 0, max: 60, from: 25 };
/** The points for a tilt of α degrees: the end of the board, the foot and the top of the post, and the place where the line of the thread meets the board. */
export const points = (alpha: number) => {
	const { hinge, board, foot, post } = VIEW;
	const base = polar(hinge, foot, alpha);
	return { end: polar(hinge, board, alpha), base, top: polar(base, post, alpha + 90), cross: polar(hinge, foot - post * Math.tan(alpha * RAD), alpha) };
};
