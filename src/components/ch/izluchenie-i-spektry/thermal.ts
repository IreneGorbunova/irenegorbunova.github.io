/**
 * Thermal radiation of a surface that absorbs everything that falls on it. Pure functions, no DOM.
 *   M(λ, T) = 2πhc²/λ⁵ / (e^{hc/(λkT)} − 1): the power that 1 м² radiates (to the whole half space) per unit of wavelength,
 *   here in Вт/м² on 1 нм of the spectrum, λ in мкм, T in К;
 *   the maximum of M: λ_м = b/T, b = 2898 мкм·К (2,9·10⁻³ м·К in the text);  the total: σT⁴;
 *   share(a, b, T): the part of the total between the wavelengths a and b, from the series of the integral
 *   F(0…λ) = 15/π⁴ · Σ e^{−nx}(x³/n + 3x²/n² + 6x/n³ + 6/n⁴), x = hc/(λkT).
 * Constants: CODATA 2018. Checks: T = 2800 К → 1,03 мкм, 3,49·10⁶ Вт/м², visible 8,7 %; 5770 К → 0,50 мкм, visible 44,7 %.
 */
const H = 6.62607015e-34;
const C = 299792458;
const K = 1.380649e-23;
const SIGMA = 5.670374419e-8;
/** Wien's constant, мкм·К. */
export const WIEN = 2897.8;
/** The edges of the visible light, мкм. */
export const VISIBLE: [number, number] = [0.38, 0.76];

const hckt = (um: number, T: number) => (H * C) / (um * 1e-6 * K * T);
/** Вт/м² on 1 нм of the spectrum at the wavelength um (мкм). */
export const power = (um: number, T: number) => {
	if (um <= 0) return 0;
	const l = um * 1e-6;
	return ((2 * Math.PI * H * C * C) / l ** 5 / Math.expm1(hckt(um, T))) * 1e-9;
};
/** The wavelength of the maximum, мкм. */
export const peak = (T: number) => WIEN / T;
/** The power that 1 м² radiates at all wavelengths, Вт. */
export const total = (T: number) => SIGMA * T ** 4;
const below = (um: number, T: number) => {
	if (um <= 0) return 0;
	const x = hckt(um, T);
	let s = 0;
	for (let n = 1; n <= 200; n++) {
		const d = Math.exp(-n * x) * (x ** 3 / n + (3 * x * x) / n ** 2 + (6 * x) / n ** 3 + 6 / n ** 4);
		s += d;
		if (d < 1e-14) break;
	}
	return (15 / Math.PI ** 4) * s;
};
/** The part (0…1) of the total between the wavelengths a and b, мкм. */
export const share = (a: number, b: number, T: number) => below(b, T) - below(a, T);
/** The spectrum in the visible light, 1 at its greatest value there: the light of a lamp or of the Sun on a screen. */
export const visibleShape = (T: number) => {
	const m = Math.min(VISIBLE[1], Math.max(VISIBLE[0], peak(T)));
	const top = power(m, T);
	return (nm: number) => power(nm / 1000, T) / top;
};

/** What the eye calls the glow of a body at the temperature T, К. */
export const GLOW: [number, string][] = [
	[800, 'не светится'],
	[1000, 'тёмно-красное'],
	[1300, 'красное'],
	[2000, 'оранжевое'],
	[3200, 'жёлтое'],
	[5000, 'жёлто-белое'],
	[Infinity, 'белое'],
];
export const glowWord = (T: number) => GLOW.find(([t]) => T < t)![1];
