/**
 * Physics of the prism spectrograph and of the X-ray tube. Pure functions, no DOM.
 *
 * SPECTROGRAPH. A prism of флинт, refracting angle 60°, n(λ) of light.ts; the light falls at the angle of the least deviation for
 * the green line of mercury 546,1 нм (54,30°). Both lenses have the focal length 200 мм, so the image of the slit is as wide as
 * the slit. Place on the screen: x = f·tg(δ₀ − δ), мм, 0 for 546,1 нм, short waves on the left (minus):
 * 404,7 → −8,66; 435,8 → −5,96; 577,0 → +1,07; 579,1 → +1,13. The weak lines 434,7 and 708,2 нм are left out.
 *
 * X-RAY TUBE. The shortest wave λ_мин = hc/(eU) = 1,240/U нм (U in кВ). The spectrum of the braking radiation over the wavelengths
 * after Kramers: I(λ) ~ (λ/λ_мин − 1)/λ³ for λ > λ_мин, its maximum at 1,5·λ_мин. The sharp lines of tungsten are left out.
 * The share of the energy of the electrons that becomes radiation: 1,1·10⁻⁹·Z·U (Z = 74, U in В).
 * The snapshot: the share of the rays of the energy ½eU that passes 2 см of soft tissue, and 1,5 см of it with 0,5 см of bone;
 * μ/ρ from the tables of NIST (soft tissue, density 1,06; bone, 1,92 г/см³), between the table points linear in the logarithms.
 */
import { index } from '../interferenciya-sveta/light';

const RAD = Math.PI / 180;
export const PRISM = 60 * RAD;
export const GREEN = 546.1;
const FOCUS = 200; // мм
/** The angle of incidence of the least deviation for the green line. */
export const INCIDENCE = Math.asin(index('flint', GREEN) * Math.sin(PRISM / 2));
/** The angle at which a ray leaves the prism (from the normal of the second face) for the refractive index n. */
export const leaves = (n: number) => Math.asin(n * Math.sin(PRISM - Math.asin(Math.sin(INCIDENCE) / n)));
/** Place of the wavelength on the screen, мм. */
export const place = (nm: number) => -FOCUS * Math.tan(leaves(index('flint', nm)) - INCIDENCE);
/** The wavelength that comes to the place x, мм (place() grows with λ). */
export const waveAt = (x: number) => {
	let [a, b] = [300, 1200];
	for (let i = 0; i < 40; i++) place((a + b) / 2) < x ? (a = (a + b) / 2) : (b = (a + b) / 2);
	return (a + b) / 2;
};
/** The lines of mercury shown by the model, relative intensities as in spectra.ts. */
export const HG_LINES: [nm: number, I: number][] = [[404.7, 400], [435.8, 1000], [546.1, 500], [577.0, 50], [579.1, 60]];
/** The widths of the slit, мм. */
export const SLITS = [0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5];
/** The number of images of the slit that do not touch their neighbor. */
export const apart = (slit: number) => {
	const x = HG_LINES.map(([nm]) => place(nm));
	return 1 + x.slice(1).filter((v, i) => v - x[i] > slit).length;
};
/** The shortest wave of the tube, нм; U in кВ. */
export const shortest = (kV: number) => 1.23984 / kV;
/** The spectrum of the tube, 1 at the maximum for 120 кВ. */
export const braking = (nm: number, kV: number) => {
	const f = (l: number, u: number) => (l > shortest(u) ? (l / shortest(u) - 1) / l ** 3 : 0);
	return f(nm, kV) / f(1.5 * shortest(120), 120);
};
/** The share of the energy of the electrons that becomes radiation. */
export const efficiency = (kV: number) => 1.1e-9 * 74 * kV * 1000;
const KEV = [15, 20, 30, 40, 50, 60];
const SOFT = [1.699, 0.823, 0.379, 0.269, 0.226, 0.205];
const BONE = [9.03, 4.0, 1.331, 0.666, 0.424, 0.315];
const table = (ys: number[], x: number) => {
	const i = Math.min(KEV.length - 2, Math.max(0, KEV.findIndex((k) => k >= x) - 1));
	const t = Math.log(x / KEV[i]) / Math.log(KEV[i + 1] / KEV[i]);
	return ys[i] * (ys[i + 1] / ys[i]) ** t;
};
/** The shares of the rays that pass the soft tissue and the place with the bone. */
export const passes = (kV: number) => {
	const [s, b] = [table(SOFT, kV / 2) * 1.06, table(BONE, kV / 2) * 1.92];
	return { soft: Math.exp(-2 * s), bone: Math.exp(-1.5 * s - 0.5 * b) };
};

// ------------------------------------------------------------------------------------------------ the scheme of the spectrograph
/** On the scheme the differences of n from the green light are enlarged so many times. */
export const SPREAD = 6;
/** The refractive index with which the scheme draws the wavelength nm. */
export const drawnIndex = (nm: number) => index('flint', GREEN) + SPREAD * (index('flint', nm) - index('flint', GREEN));
type P = [number, number];
/** The ray from p along the unit vector u meets the line through a and b. */
export const meet = ([px, py]: P, [ux, uy]: P, [ax, ay]: P, [bx, by]: P): P => {
	const [ex, ey] = [bx - ax, by - ay];
	const t = ((ax - px) * ey - (ay - py) * ex) / (ux * ey - uy * ex);
	return [px + ux * t, py + uy * t];
};
/** The unit vector u after refraction at a face with the unit normal m that points against u; k = n₁/n₂. */
export const refract = ([ux, uy]: P, [mx, my]: P, k: number): P => {
	const c = -(ux * mx + uy * my);
	const q = k * c - Math.sqrt(1 - k * k * (1 - c * c));
	return [k * ux + q * mx, k * uy + q * my];
};
