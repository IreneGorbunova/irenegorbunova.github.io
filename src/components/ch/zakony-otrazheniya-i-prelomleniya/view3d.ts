/**
 * A camera that turns about the vertical axis z through the origin and looks at the point (0; 0; look): perspective projection of a small
 * scene to the drawing (y points down). Lengths in units of the scene; pure functions, no DOM.
 *   turn   degrees between the direction to the camera and the normal (−y) of the plane xz: at 90° the camera stands in this
 *          plane, and every line of the plane falls on one vertical line of the drawing.
 */
import { RAD, pt, type P } from '../otrazhenie-i-prelomlenie/orp';

export type P3 = [x: number, y: number, z: number];
export interface Camera {
	turn: number;
	/** degrees above the horizon */
	rise: number;
	/** distance from the axis point it looks at */
	far: number;
	look: number;
	/** px per unit at the axis, and the drawing's place of the point it looks at */
	scale: number;
	at: P;
}
export const project = (c: Camera) => {
	const [s, k] = [Math.sin(c.turn * RAD), Math.cos(c.turn * RAD)];
	const [se, ce] = [Math.sin(c.rise * RAD), Math.cos(c.rise * RAD)];
	return ([x, y, z]: P3): P => {
		const right = x * k + y * s;
		const toward = (x * s - y * k) * ce + (z - c.look) * se; // toward the camera
		const up = (z - c.look) * ce - (x * s - y * k) * se;
		const m = (c.scale * c.far) / (c.far - toward);
		return pt(c.at.x + right * m, c.at.y - up * m);
	};
};
