/**
 * The physics of stars for the chapters of «Строение Вселенной». Pure functions, no DOM. T in К, L, R, M in units of the Sun unless a name says otherwise.
 *
 * LAWS. L = 4πR²σT⁴ → R/R☉ = √(L/L☉)·(T☉/T)²;  I = L/(4πd²);  d = 1/p (пк, ″);  λ_м = b/T;  L ≈ M^3,5 and the time on the main sequence
 * 10¹⁰ лет·M/L;  m₁r₁ = m₂r₂, m₁ + m₂ = a³/T² (а.е., years);  r_g = 2GM/c². Constants: the values the texts calculate with.
 * COLOR of a star: ofSpectrum(light.ts) of the thermal curve (thermal.ts) against a white of 8000 К, the light of the stars that are called white (class A),
 * brought to full brightness; 5772 К is a warm white.
 * MAIN SEQUENCE. MS: Zombeck, Handbook of Space Astronomy and Astrophysics (mass, luminosity, temperature).
 * STARS of the diagram. Sirius: Bond et al. 2017; α Cen: Akeson et al. 2021; Procyon and 40 Eri B: Bond et al. 2015, 2017; Spica: Tkachenko et al. 2016;
 * Betelgeuse: 3600 К with the radius of Joyce et al. 2020 (arXiv 2006.09837), 764 R☉; Polaris: L from the radius 46,3 R☉ of Evans et al. 2024 and 6015 К; the others: the sources of the infoboxes of en.wikipedia.org, read on 22 Dec 2026.
 * LINES of the classes: wavelengths as in spectra.ts (NIST), depths typical for the class, not measured. The lines of hydrogen need atoms on the second
 * level; their share (Boltzmann and Saha, electron pressure 20 Па) is 5·10⁻⁹ at 5800 К, 6·10⁻⁶ at 9500 К (the greatest), 1,5·10⁻⁷ at 20 000 К.
 */
import { css, ofSpectrum, times, type Rgb } from '../interferenciya-sveta/light';
import { SUN, type Line, type Spectrum } from '../izluchenie-i-spektry/spectra';
import { power, visibleShape } from '../izluchenie-i-spektry/thermal';

export const SIGMA = 5.67e-8; // Вт/(м²·К⁴)
export const WIEN_M = 2.9e-3; // м·К
export const G = 6.67e-11; // Н·м²/кг²
export const C = 3e8; // м/с
export const L_SUN = 3.83e26; // Вт
export const R_SUN = 6.96e8; // м
export const T_SUN = 5772; // К
export const M_SUN = 1.99e30; // кг
export const PC = 3.09e16; // м
export const LY_IN_PC = 3.26;
/** The orbit of the Earth in radii of the Sun. */
export const AU_IN_RSUN = 1.496e11 / R_SUN;

export const radius = (L: number, T: number) => Math.sqrt(L) * (T_SUN / T) ** 2;
export const luminosity = (R: number, T: number) => R * R * (T / T_SUN) ** 4;
/** Вт/м² at the Earth from a star of L☉ at the distance d пк. */
export const intensity = (L: number, d: number) => (L * L_SUN) / (4 * Math.PI * (d * PC) ** 2);
/** L☉ from the intensity and the distance. */
export const fromIntensity = (I: number, d: number) => (4 * Math.PI * (d * PC) ** 2 * I) / L_SUN;
export const byMass = (M: number) => M ** 3.5;
export const lifetime = (M: number) => (1e10 * M) / byMass(M);
/** r_g in км. */
export const gravRadius = (M: number) => (2 * G * M * M_SUN) / C ** 2 / 1000;

/** Two stars round their common center: r₁, r₂ (а.е.) and T (years) from the masses and the distance a. */
export const pair = (m1: number, m2: number, a: number) => ({ r1: (a * m2) / (m1 + m2), r2: (a * m1) / (m1 + m2), T: Math.sqrt(a ** 3 / (m1 + m2)) });

// ------------------------------------------------------------------------------------------------ color and class
const bright = (c: Rgb): Rgb => {
	const lo = Math.min(0, ...c);
	const d = c.map((v) => v - lo) as Rgb;
	return times(d, 1 / Math.max(...d));
};
const WHITE = ofSpectrum(visibleShape(8000));
const colors = new Map<number, string>();
/** The color of a star of the temperature T as «rgb(…)». */
export const color = (T: number) => {
	const key = Math.round(Math.log(T) * 200);
	if (!colors.has(key)) colors.set(key, css(bright(ofSpectrum(visibleShape(Math.exp(key / 200))).map((v, i) => v / WHITE[i]) as Rgb)));
	return colors.get(key)!;
};

export type ClassId = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
/** The coolest T of each class. */
export const CLASSES: [ClassId, number][] = [['O', 30000], ['B', 10000], ['A', 7500], ['F', 6000], ['G', 5200], ['K', 3700], ['M', 0]];
export const classOf = (T: number): ClassId => CLASSES.find(([, low]) => T >= low)![0];
/** White dwarfs have classes of their own: every star smaller than 0,03 R☉ (the smallest stars of the main sequence have 0,1). */
export const isDwarf = (L: number, T: number) => radius(L, T) < 0.03;

/** Dark lines and bands of a class with the temperature of its strip. `wide` lines are broad (half width in нм), `bands` have a sharp edge at the head and fade toward long waves. */
interface ClassSpectrum {
	T: number;
	lines: Line[];
	wide?: { nm: number; b: number; w: number }[];
	bands?: Line[];
}
const at = (b: number, ...nm: number[]): Line[] => nm.map((v) => ({ nm: v, b }));
const BALMER = [656.3, 486.1, 434.0, 410.2, 397.0];
export const BAND = 12; // нм
export const SPECTRA: Record<ClassId, ClassSpectrum> = {
	O: { T: 40000, lines: [...at(0.25, 420.0, 447.1), ...at(0.35, 454.2, 468.6), ...at(0.3, 656.3, 486.1, 434.0, 410.2)] },
	B: { T: 20000, lines: [...at(0.45, 402.6, 587.6), ...at(0.55, 447.1, 656.3, 486.1, 434.0, 410.2), ...at(0.2, 471.3, 501.6), ...at(0.3, 492.2), ...at(0.35, 667.8)] },
	A: { T: 9700, lines: at(0.2, 393.4), wide: BALMER.map((nm) => ({ nm, b: 1, w: 3 })) },
	F: { T: 6600, lines: [...at(0.6, 656.3, 486.1, 434.0, 410.2), ...at(0.7, 393.4, 396.8), ...at(0.25, 438.4, 527.0), ...at(0.3, 517.3), ...at(0.2, 589.0, 589.6)] },
	G: { T: 5800, lines: SUN },
	K: {
		T: 4400,
		lines: [...at(0.2, 656.3, 486.1), ...at(1, 393.4, 396.8), ...at(0.8, 422.7, 516.7, 517.3, 518.4), ...at(0.7, 430.8), ...at(0.6, 438.4, 440.5, 527.0, 532.8), ...at(0.75, 589.0, 589.6)],
	},
	M: { T: 3300, lines: [...at(1, 422.7), ...at(0.8, 589.0, 589.6)], bands: at(0.8, 476.1, 495.4, 516.7, 544.8, 584.7, 615.9, 665.1, 705.4) },
};
/** A white dwarf of the class DA: broad lines of hydrogen and nothing else. */
export const WHITE_DWARF: Omit<ClassSpectrum, 'T'> = { lines: [], wide: BALMER.slice(0, 4).map((nm) => ({ nm, b: 0.85, w: 5 })) };

const TAKEN = 0.9; // the share of light that a line of the depth 1 takes, as through() of spectra.ts
/** The share of the thermal light that the broad lines and the bands let through at nm. */
const veil = (c: Omit<ClassSpectrum, 'T'>) => (nm: number) => {
	let k = 1;
	for (const l of c.wide ?? []) k *= 1 - TAKEN * l.b * Math.max(0, 1 - ((nm - l.nm) / l.w) ** 2) ** 2;
	for (const h of c.bands ?? []) if (nm >= h.nm && nm < h.nm + BAND) k *= 1 - TAKEN * h.b * (1 - (nm - h.nm) / BAND);
	return k;
};
/** The light of a star for strip.ts, the greatest brightness of the visible part 1; T may differ from that of the class. */
export const spectrum = (c: Omit<ClassSpectrum, 'T'>, T: number): Spectrum => {
	const shape = visibleShape(T);
	const seen = veil(c);
	return {
		all: (nm) => shape(nm) * seen(nm),
		dark: c.lines,
		edges: [...(c.wide ?? []).flatMap((l) => [-1, -0.6, -0.3, 0, 0.3, 0.6, 1].map((q) => l.nm + q * l.w)), ...(c.bands ?? []).flatMap((h) => [h.nm, h.nm + BAND / 3, h.nm + BAND])],
	};
};
export const spectrumOfClass = (id: ClassId) => spectrum(SPECTRA[id], SPECTRA[id].T);

/** The thermal curve against the wavelength in нм, 1 at its top. */
export const curve = (T: number) => {
	const top = power(2.8978e3 / T, T);
	return (nm: number) => power(nm / 1000, T) / top;
};

// ------------------------------------------------------------------------------------------------ stars
/** M, L, T of the main sequence. */
export const MS: [number, number, number][] = [
	[0.1, 0.0012, 2650], [0.15, 0.0027, 3120], [0.6, 0.072, 3800], [0.69, 0.16, 4410], [0.78, 0.4, 5240], [0.93, 0.79, 5610], [1, 1, 5780], [1.1, 1.26, 5920],
	[1.3, 2.5, 6540], [1.7, 6, 7240], [2.1, 20, 8620], [3.2, 80, 10800], [6.5, 800, 16400], [18, 20000, 30000], [40, 500000, 38000], [60, 790000, 44000],
];

export interface Star {
	name: string;
	T: number;
	L: number;
	/** where the name stands: right of the point, left, above, below */
	at?: 'r' | 'l' | 't' | 'b';
	/** the name fits only on a wide diagram */
	wide?: boolean;
	/** another place on a narrow one */
	narrow?: 'r';
}
export const STARS: Star[] = [
	{ name: 'Солнце', T: 5772, L: 1 },
	{ name: 'Сириус A', T: 9850, L: 25, at: 'l', narrow: 'r' },
	{ name: 'Сириус B', T: 25400, L: 0.0245 },
	{ name: 'Вега', T: 9600, L: 47, at: 't', wide: true },
	{ name: 'Регул', T: 12500, L: 340, wide: true },
	{ name: 'Спика', T: 25300, L: 20500 },
	{ name: 'Ригель', T: 12100, L: 120000, at: 'l' },
	{ name: 'Денеб', T: 8900, L: 118000 },
	{ name: 'Канопус', T: 7400, L: 16600, at: 'l' },
	{ name: 'Полярная', T: 6015, L: 2500, at: 'l' },
	{ name: 'α Центавра A', T: 5750, L: 1.5, at: 't', wide: true },
	{ name: 'α Центавра B', T: 5150, L: 0.5, wide: true },
	{ name: '61 Лебедя A', T: 4400, L: 0.15, at: 'b', wide: true },
	{ name: 'Проксима Центавра', T: 2830, L: 0.00157, at: 'l' },
	{ name: 'Поллукс', T: 4810, L: 38, at: 'b', wide: true },
	{ name: 'Капелла', T: 4970, L: 79, at: 'l', wide: true },
	{ name: 'Арктур', T: 4290, L: 170 },
	{ name: 'Бетельгейзе', T: 3600, L: 87000, at: 'b' },
	{ name: 'звезда ван Маанена', T: 6130, L: 0.00017, at: 'l' },
];

/** Stars weighed in double systems (Проксима: from its light): M, L; the named ones carry a name in the picture. */
export const WEIGHED: { name: string; M: number; L: number; shown?: boolean }[] = [
	{ name: 'Проксима Центавра', M: 0.122, L: 0.00157, shown: true },
	{ name: '61 Лебедя B', M: 0.63, L: 0.097 },
	{ name: '61 Лебедя A', M: 0.68, L: 0.15 },
	{ name: 'α Центавра B', M: 0.91, L: 0.5 },
	{ name: 'Солнце', M: 1, L: 1, shown: true },
	{ name: 'α Центавра A', M: 1.08, L: 1.5 },
	{ name: 'Процион A', M: 1.48, L: 7 },
	{ name: 'Сириус A', M: 2.06, L: 24.7, shown: true },
	{ name: 'β Возничего', M: 2.36, L: 47 },
	{ name: 'Спика B', M: 6.4, L: 2300, shown: true },
	{ name: 'Спика A', M: 10, L: 20500, shown: true },
];
