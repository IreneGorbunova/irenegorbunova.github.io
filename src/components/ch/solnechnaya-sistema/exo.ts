/**
 * How a planet of another star is found, for ExoplanetPicture: the light of a star with a planet in front of it and the way of the star around the
 * common center of mass. The disc of the star shines evenly, so the brightness is 1 − (covered area)/(area of the disc); in the middle 1 − k².
 */
/** Area common to two circles of the radii 1 and k whose centers are d apart. */
const common = (k: number, d: number) => {
	if (d >= 1 + k) return 0;
	if (d <= 1 - k) return Math.PI * k * k;
	const a = Math.acos((d * d + 1 - k * k) / (2 * d));
	const b = Math.acos((d * d + k * k - 1) / (2 * d * k));
	return a - Math.sin(2 * a) / 2 + k * k * (b - Math.sin(2 * b) / 2);
};
/** Brightness of the star when the center of the planet (radius k) stands at (x, y), all in radii of the star. */
export const brightness = (k: number, x: number, y: number) => 1 - common(k, Math.hypot(x, y)) / Math.PI;
