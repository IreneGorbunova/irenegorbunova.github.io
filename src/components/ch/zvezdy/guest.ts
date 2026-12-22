/**
 * The sky in the east before dawn on 4 July 1054 (Julian calendar) over Kaifeng (34,8° N, 114,35° E), 03:07 by the local mean time: x to the right (south) and
 * y upward in degrees from the point 24° over the horizon in the direction of the supernova (azimuth 70°), stereographic. Stars: Yale Bright Star Catalogue,
 * V ≤ 4,5, precessed from J2000. The Moon: the main terms of Meeus, Astronomical Algorithms, ch. 47; 56° from the Sun, 22 % of its disc is lit.
 */
// prettier-ignore
export const SKY: [x: number, y: number, V: number][] = [
	[-16.2, 1.8, 0.1], [12.9, -8.7, 0.8], [-3.9, -11, 1.6], [-20.7, -4.6, 1.9], [-15.2, -10.3, 2.6], [-3.7, -3.2, 2.7], [12.1, 5.1, 2.9],
	[4.4, 7.4, 2.9], [-3.2, 10.5, 2.9], [-9, 16.5, 3], [-12.8, 2.5, 3], [0.2, -17.8, 3], [19.1, -17.1, 3.2], [-11.3, 0.2, 3.2], [14.4, -7.6, 3.4],
	[20.9, -3.4, 3.5], [11.5, -5.8, 3.5], [28.5, 3, 3.6], [11.9, 4.7, 3.6], [15.7, -5.9, 3.6], [27.6, 2.8, 3.7], [12.3, 5.6, 3.7], [20.1, -18.2, 3.7],
	[-27.3, 2.6, 3.7], [5, 9.5, 3.8], [-4.4, 13.9, 3.8], [13.7, -5.5, 3.8], [14.3, -7.5, 3.8], [-10.7, 0.7, 3.8], [12, 5.5, 3.9], [26.5, -7.4, 3.9],
	[0.5, 8.4, 4], [-11, 12.5, 4], [-26.6, 12.9, 4], [-15.4, -7.8, 4], [24.1, 3.4, 4.1], [-12.1, 11.9, 4.1], [12.5, -14.6, 4.1], [12.3, 5.2, 4.2],
	[9.3, -3.4, 4.2], [-8, 4.8, 4.2], [18.3, -12.2, 4.2], [31.9, 13, 4.3], [19.8, 10.8, 4.3], [12, 5.7, 4.3], [-13.2, 14.1, 4.3], [22.2, -8.6, 4.3],
	[13, -5.8, 4.3], [8.7, -3.4, 4.3], [16, -11.4, 4.3], [6.6, -6.4, 4.3], [-21.5, -3.9, 4.3], [-12.1, -18.4, 4.3], [17.3, -16.2, 4.4],
	[3.1, -18.5, 4.4], [10.2, 12.8, 4.5], [14.9, -7.2, 4.5], [-20.5, 9.2, 4.5], [-32.8, 4.6, 4.5],
];
export const GUEST = { x: 0, y: -16.7 };
export const MOON = { x: 13, y: -0.4, lit: 0.22 };
export const SUN = { x: -28.2, y: -43.5 };
/** The horizon: y at the middle of the view and 30° aside. */
export const HORIZON = { mid: -24.4, side: -22.5 };
