/**
 * The Earth in section along the meridian where it is noon; the Sun is far to the left, so its parallel rays run to the right, the north is up.
 * Directions are angles in degrees counted from the axis x (to the right) counterclockwise; y points up. The direction to the Sun is 180°.
 *   vertical at the latitude φ:  180° − (φ − δ);   the equator of the day side: 180° + δ;   the north pole: 90° + δ (leans to the Sun by δ).
 * So the three angles at the center are true: δ between the equator and the rays, φ between the equator and the vertical,
 * z = φ − δ between the rays and the vertical; the height of the Sun is h = 90° − |z|.
 */
import { DEG, noonHeight, zenithAngle } from './sun';

export type Pt = [number, number];

export const TO_SUN = 180;
export const vertical = (lat: number, dec: number) => 180 - zenithAngle(lat, dec);
export const equatorDir = (dec: number) => vertical(0, dec);
export const northDir = (dec: number) => vertical(90, dec);
export const at = (deg: number, r = 1): Pt => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];

export interface Noon {
	/** degrees, positive: the Sun in the south */
	z: number;
	/** height of the Sun, negative below the horizon */
	h: number;
	/** direction of the vertical, of the horizon to the north, of the horizon on the side of the Sun */
	up: number;
	north: number;
	sunSide: number;
	/** 1: the shadow points north, −1: south, 0: no shadow or no Sun */
	shadow: 1 | -1 | 0;
}
export const noonAt = (lat: number, dec: number): Noon => {
	const z = zenithAngle(lat, dec);
	const h = noonHeight(lat, dec);
	const up = vertical(lat, dec);
	const north = up - 90;
	return { z, h, up, north, sunSide: z >= 0 ? up + 90 : up - 90, shadow: h <= 0 || Math.abs(z) < 0.05 ? 0 : z > 0 ? 1 : -1 };
};

/** A parallel in the section: the chord from its noon point to its midnight point (unit radius), and where it leaves the light. */
export const parallel = (lat: number, dec: number) => {
	const noon = at(vertical(lat, dec));
	const night = at(northDir(dec) - (90 - lat));
	// the light covers x < 0
	const lit = noon[0] >= 0 && night[0] >= 0 ? 0 : noon[0] <= 0 && night[0] <= 0 ? 1 : noon[0] / (noon[0] - night[0]);
	const edge: Pt = [noon[0] + (night[0] - noon[0]) * lit, noon[1] + (night[1] - noon[1]) * lit];
	return { noon, night, lit, edge };
};
/**
 * The point of a parallel at the hour angle H (degrees, 0 at noon) on the unit sphere: x and y in the plane of the section, `front` its depth toward the
 * reader. With the Sun on the left and the north up he looks from the east of the noon meridian, so the Earth carries the points of the near side (H from 0
 * to 180) from the day on the left to the night on the right.
 */
export const onParallel = (lat: number, dec: number, H: number) => {
	const [n, m] = [at(vertical(lat, dec)), at(northDir(dec) - (90 - lat))];
	const c = Math.cos(H * DEG);
	return { x: (n[0] + m[0]) / 2 + ((n[0] - m[0]) / 2) * c, y: (n[1] + m[1]) / 2 + ((n[1] - m[1]) / 2) * c, front: Math.cos(lat * DEG) * Math.sin(H * DEG) };
};
