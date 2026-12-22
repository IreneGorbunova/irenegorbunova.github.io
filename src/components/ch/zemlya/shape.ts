/**
 * The figure of the Earth: a meridian is an ellipse with the half axes a = 6378,1 км and b = 6356,8 км. At the geographic latitude φ (the angle between the
 * plumb line, the normal of the ellipse, and the equator) the point is
 *   x = a² cos φ / √(a² cos² φ + b² sin² φ),  y = b² sin φ / √(…),
 * the radius of curvature of the meridian M = a² b² / (a² cos² φ + b² sin² φ)^1,5: the length of 1° is M·π/180, 110,6 км at the equator and 111,7 км at the pole.
 */
import { DEG } from './sun';

export const A_KM = 6378.137;
export const B_KM = 6356.752;
/** Half axis of the drawing in units of a with the flattening (a − b)/a enlarged k times. */
export const flattened = (k: number) => 1 - k * (1 - B_KM / A_KM);
const w = (b: number, lat: number) => Math.hypot(Math.cos(lat * DEG), b * Math.sin(lat * DEG));
/** Point of the ellipse 1 × b where the plumb line makes the angle lat with the equator. */
export const onEllipse = (b: number, lat: number): [number, number] => [Math.cos(lat * DEG) / w(b, lat), (b * b * Math.sin(lat * DEG)) / w(b, lat)];
/** Radius of curvature of the ellipse 1 × b at this point. */
export const curvature = (b: number, lat: number) => (b * b) / w(b, lat) ** 3;
/** Where the plumb line of this point meets the plumb lines beside it, for a narrow bundle. */
export const centerOf = (b: number, lat: number): [number, number] => {
	const [x, y] = onEllipse(b, lat);
	const M = curvature(b, lat);
	return [x - M * Math.cos(lat * DEG), y - M * Math.sin(lat * DEG)];
};
/** Length of the arc between two latitudes of the ellipse 1 × b. */
export const arcLength = (b: number, from: number, to: number, n = 200) => {
	let s = 0;
	for (let i = 0; i < n; i++) s += curvature(b, from + ((to - from) * (i + 0.5)) / n) * ((to - from) / n) * DEG;
	return s;
};
export const degreeKm = (lat: number) => A_KM * curvature(B_KM / A_KM, lat) * DEG;

/** Speed of the surface at the latitude, м/с: 2πR cos φ / T with R = 6378 км at the equator and 6371 км elsewhere, T = 86 164 с. */
export const T_SIDEREAL = 86164;
export const surfaceSpeed = (lat: number) => (2 * Math.PI * (lat === 0 ? 6.378e6 : 6.371e6) * Math.cos(lat * DEG)) / T_SIDEREAL;
