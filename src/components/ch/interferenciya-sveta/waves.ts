/**
 * Geometry and phases of «Дисперсия и интерференция света» (grade 11): pure functions, no DOM. Colors, n(λ) and the exact
 * reflection of a film are in light.ts. Angles in radians, wavelengths in нм; other units stand at each function.
 */
export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;

// ------------------------------------------------------------------------------------------------ the rainbow drop
export interface DropRay {
	/** Angle of incidence, angle of refraction, angle between the outgoing ray and the direction back to the Sun. */
	alpha: number;
	gamma: number;
	phi: number;
	/** Polar angles (counter-clockwise from the right) of the points of entry, of reflection and of exit. */
	entry: number;
	back: number;
	exit: number;
}
/**
 * A horizontal ray enters a round drop of the refractive index n from the left at the height b (share of the radius, 0…1)
 * and leaves it after one reflection: sin α = b, sin γ = b/n, φ = 4γ − 2α. The outgoing ray runs left and down at φ to the
 * horizontal. n = 1,3306 (700 нм), b = 0,30: α 17,5°, γ 13,0°, φ 17,2°.
 */
export const dropRay = (b: number, n: number): DropRay => {
	const alpha = Math.asin(b);
	const gamma = Math.asin(b / n);
	return { alpha, gamma, phi: 4 * gamma - 2 * alpha, entry: Math.PI - alpha, back: 2 * gamma - alpha, exit: 4 * gamma - alpha - Math.PI };
};
/** The greatest φ of the drop: at b² = (4 − n²)/3. 42,4° for n(700 нм), 41,7° for n(530), 40,5° for n(400) of water. */
export const maxDropRay = (n: number) => {
	const b = Math.sqrt((4 - n * n) / 3);
	return { b, phi: dropRay(b, n).phi };
};

// ------------------------------------------------------------------------------------------------ the double slit
/** Width of a fringe, мм: Δx = λL/d for λ in нм, the distance to the screen L in м, the distance of the slits d in мм. */
export const fringe = (nm: number, L: number, d: number) => (nm * 1e-6 * (L * 1e3)) / d;
/** Share of the light at x мм from the middle of the screen; 1 in the middle of a bright fringe (four times one slit alone). */
export const doubleSlit = (x: number, width: number) => Math.cos((Math.PI * x) / width) ** 2;
/** Light of one slit alone on the same scale. */
export const ONE_SLIT = 0.25;

// ------------------------------------------------------------------------------------------------ an air gap
/** Share of the light reflected by an air gap of h нм between two glasses, the greatest = 1; h = 0 is dark: sin²(2πh/λ). */
export const gapLight = (h: number, nm: number) => Math.sin((TAU * h) / nm) ** 2;
/** The gap at r мм from the point of touching under a lens with the radius of curvature R м, in нм: h = r²/(2R). */
export const lensGap = (r: number, R: number) => ((r * r) / (2 * R)) * 1e3;
/** Radius of the dark ring number k, мм: r = √(kλR). */
export const darkRing = (k: number, nm: number, R: number) => Math.sqrt(k * nm * 1e-6 * R * 1e3);

// ------------------------------------------------------------------------------------------------ two waves reflected by a film
/**
 * The phases of wave 1 (from the upper boundary) and wave 2 (from the lower one) above a film n2 of the thickness h нм
 * between n1 and n3, light straight down: the way 2·h·n2 and half a wave at every reflection from a denser medium.
 */
export const filmPhases = (n1: number, n2: number, n3: number, h: number, nm: number) => ({
	one: n2 > n1 ? Math.PI : 0,
	two: (n3 > n2 ? Math.PI : 0) - (TAU * 2 * n2 * h) / nm,
});
/** Amplitude of the light reflected by one boundary, a share of the incoming amplitude. */
export const edgeAmplitude = (n1: number, n2: number) => Math.abs(n1 - n2) / (n1 + n2);

// ------------------------------------------------------------------------------------------------ wave trains
/** A repeatable random number 0…1 for the whole number i. */
export const rand = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/**
 * Light of a lamp as a row of wave trains, seen `s` wavelengths behind the front of train number 0 (s grows with time):
 * each train is `len` waves long with soft ends, a new one starts every `every` waves with a phase of its own.
 * Returns the number of the train, its phase, the envelope 0…1 and the field −1…1.
 */
export const train = (s: number, seed: number, len = 6.5, every = 8) => {
	const i = Math.floor(s / every);
	const u = s - i * every;
	const phase = TAU * rand(i * 7 + seed);
	const soft = 1.1;
	const env = u > len ? 0 : Math.min(1, u / soft, (len - u) / soft);
	const e = env * env * (3 - 2 * env);
	return { i, phase, env: e, field: e * Math.cos(TAU * u + phase) };
};
