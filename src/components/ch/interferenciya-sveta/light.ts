/**
 * Light by its wavelength: the one place of the optics chapters for the color of light, for n(λ) and for the light that a
 * thin film reflects. Pure functions, no DOM. Wavelengths and thicknesses in нм.
 *
 * COLOR. A color is `Rgb`: LINEAR sRGB, 1 = full brightness of the screen. Light adds up in these values, and only css() or
 * bytes() code them for the screen (the sRGB curve). Rules for a picture:
 *   1. get the linear color of every place: ofWave(nm) times the share of light, or ofSpectrum(share of light by wavelength);
 *   2. multiply by ONE exposure for the whole picture (never by a separate one for each point);
 *   3. css(color) for a fill, bytes(color) for a pixel of a canvas.
 * ofWave(nm) starts from spectral() of the chapter on electromagnetic waves (grade 9), so one color of light looks the same in
 * both grades. ofSpectrum() sums over 380–760 нм with step 5 нм the CIE 1931 matching functions in the multi-lobe fit of
 * Wyman, Sloan, Shirley (JCGT 2, 2013), takes XYZ to linear sRGB (D65 matrix) and divides by the same sum for an equal-energy
 * spectrum: f ≡ 1 gives (1, 1, 1), a flat spectrum is a pure gray. A color outside the screen's range (css, bytes): white is
 * added until the least channel is 0, so the hue stays; then, if a channel is above 1, all three are divided by it.
 *
 * REFRACTIVE INDEX n = A + B/λ² (λ in мкм): крон and флинт are the glasses of PrismLab (grade 9), water at 20 °C is a fit to
 * Daimon and Masumura 2007 (error below 0,0004 in 380–760 нм). n(400), n(530), n(700): крон 1,5308; 1,5196; 1,5132;
 * флинт 1,6501; 1,6261; 1,6125; water 1,3437; 1,3354; 1,3306.
 *
 * THIN FILM, light straight down: filmR(n1, n2, n3, h, nm) is the exact share of light that a film n2 of the thickness h between
 * the media n1 (above) and n3 (below) reflects, R = |(r₁ + r₂e^{2iβ})/(1 + r₁r₂e^{2iβ})|², r₁ = (n₁ − n₂)/(n₁ + n₂),
 * r₂ = (n₂ − n₃)/(n₂ + n₃), β = 2πn₂h/λ. The lost half wave is the sign of r, nothing has to be added by hand.
 */
import { spectral } from '../elektromagnitnye-volny-svet/evs';

/** The visible light of the textbook, нм. */
export const VIS: [number, number] = [380, 760];

/** The light buttons of the models of interference and diffraction, in this order; nm = 0 is white light. */
export const LIGHTS = [
	{ id: 'white', name: 'Белый', nm: 0 },
	{ id: 'red', name: 'Красный', nm: 650 },
	{ id: 'green', name: 'Зелёный', nm: 530 },
	{ id: 'blue', name: 'Синий', nm: 450 },
] as const;
/** The words of a chosen light: «Свет: красный, 650 нм», «Свет: белый». */
export const lightName = (l: { name: string; nm: number }) => `Свет: ${l.name.toLowerCase()}${l.nm ? `, ${l.nm}\u00a0нм` : ''}`;

// ------------------------------------------------------------------------------------------------ color
/** Linear sRGB, 1 = full brightness; values outside 0…1 are allowed until css() or bytes(). */
export type Rgb = [number, number, number];

/** The sRGB curve: linear 0…1 → coded 0…1, and back. */
export const code = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
export const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));

/** The color times a number (an exposure, a share of light); the sum of two lights. */
export const times = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k];
export const plus = (a: Rgb, b: Rgb): Rgb => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Linear color → a color the screen can show, coded 0…1. */
const fit = (c: Rgb): Rgb => {
	const lo = Math.min(0, c[0], c[1], c[2]);
	const hi = Math.max(1, c[0] - lo, c[1] - lo, c[2] - lo);
	return [code((c[0] - lo) / hi), code((c[1] - lo) / hi), code((c[2] - lo) / hi)];
};
/** Three bytes 0…255 for a pixel of a canvas. */
export const bytes = (c: Rgb): Rgb => fit(c).map((v) => Math.round(255 * v)) as Rgb;
/** «rgb(…)» for a fill, a stroke or a gradient stop. */
export const css = (c: Rgb) => `rgb(${bytes(c).join(', ')})`;

/** Light of one wavelength at full brightness (dim toward both ends of the spectrum, where the eye sees little). */
export const ofWave = (nm: number): Rgb => (spectral(nm).match(/\d+/g) as string[]).map((v) => decode(Number(v) / 255)) as Rgb;

const lobe = (x: number, m: number, s1: number, s2: number) => Math.exp(-0.5 * ((x - m) * (x < m ? s1 : s2)) ** 2);
/** The CIE 1931 matching functions x̄, ȳ, z̄ at the wavelength nm. */
export const matching = (nm: number): [number, number, number] => [
	1.056 * lobe(nm, 599.8, 0.0264, 0.0323) + 0.362 * lobe(nm, 442.0, 0.0624, 0.0374) - 0.065 * lobe(nm, 501.1, 0.049, 0.0382),
	0.821 * lobe(nm, 568.8, 0.0213, 0.0247) + 0.286 * lobe(nm, 530.9, 0.0613, 0.0322),
	1.217 * lobe(nm, 437.0, 0.0845, 0.0278) + 0.681 * lobe(nm, 459.0, 0.0385, 0.0725),
];

const STEP = 5;
/** For every summed wavelength: its share of the linear R, G, B of white light and of the brightness for the eye. */
const TABLE = (() => {
	const rows = Array.from({ length: (VIS[1] - VIS[0]) / STEP + 1 }, (_, i) => {
		const nm = VIS[0] + i * STEP;
		const [x, y, z] = matching(nm);
		return { nm, y, c: [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z] };
	});
	const sum = [0, 1, 2].map((j) => rows.reduce((s, r) => s + r.c[j], 0));
	const sy = rows.reduce((s, r) => s + r.y, 0);
	return rows.map((r) => ({ nm: r.nm, y: r.y / sy, c: r.c.map((v, j) => v / sum[j]) as Rgb }));
})();

/** The color of light with the spectrum f(нм); f ≡ 1 is white (1, 1, 1). */
export const ofSpectrum = (f: (nm: number) => number): Rgb => {
	const out: Rgb = [0, 0, 0];
	for (const { nm, c } of TABLE) {
		const v = f(nm);
		out[0] += v * c[0];
		out[1] += v * c[1];
		out[2] += v * c[2];
	}
	return out;
};
/** The mean of f(нм) over the visible light, weighted by the sensitivity of the eye ȳ. */
export const eyeMean = (f: (nm: number) => number) => TABLE.reduce((s, r) => s + r.y * f(r.nm), 0);
/** Light of one of the buttons: `share` is the share of light at a wavelength; nm = 0 is white light. */
export const lit = (nm: number, share: (nm: number) => number): Rgb => (nm ? times(ofWave(nm), share(nm)) : ofSpectrum(share));

/** Stops of a gradient that shows the spectrum from `from` to `to` нм in the colors of single wavelengths: at 0…1. */
export const spectrumStops = (from = VIS[0], to = VIS[1], n = 39) =>
	Array.from({ length: n }, (_, i) => ({ at: i / (n - 1), nm: from + ((to - from) * i) / (n - 1) })).map((s) => ({ ...s, color: spectral(s.nm) }));
/** The color of a line, a letter or a curve that stands for light of the wavelength nm: readable on the page in both themes. */
export const ink = (nm: number) => (nm ? `color-mix(in oklab, ${spectral(nm)} 72%, var(--sl-color-white))` : 'var(--sl-color-gray-1)');

// ------------------------------------------------------------------------------------------------ refraction
/** n = A + B/λ², λ in мкм. */
export const MEDIA = {
	crown: { name: 'крон', A: 1.5046, B: 0.0042 },
	flint: { name: 'флинт', A: 1.5943, B: 0.00892 },
	water: { name: 'вода', A: 1.3243, B: 0.00311 },
} as const;
export type Medium = keyof typeof MEDIA;
/** The refractive index of the medium for light of the wavelength nm (in vacuum). */
export const index = (m: Medium, nm: number) => MEDIA[m].A + MEDIA[m].B / (nm / 1000) ** 2;

// ------------------------------------------------------------------------------------------------ thin films
/** The share of light (0…1) reflected by a film n2 of the thickness h нм between the media n1 (above) and n3 (below). */
export const filmR = (n1: number, n2: number, n3: number, h: number, nm: number) => {
	const r1 = (n1 - n2) / (n1 + n2);
	const r2 = (n2 - n3) / (n2 + n3);
	const c = 2 * r1 * r2 * Math.cos((4 * Math.PI * n2 * h) / nm);
	return (r1 * r1 + r2 * r2 + c) / (1 + r1 * r1 * r2 * r2 + c);
};
