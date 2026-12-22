/**
 * The physics of «Галактики и Вселенная» (grade 11). Pure functions, no DOM. School values of the constants, the same as in the text of the chapter:
 * G = 6,67·10⁻¹¹ Н·м²/кг², c = 3·10⁸ м/с, M☉ = 1,99·10³⁰ кг, 1 а.е. = 1,496·10¹¹ м, 1 пк = 3,09·10¹⁶ м = 3,26 св. года, 1 год = 3,16·10⁷ с, H = 70 км/(с·Мпк).
 * Sources: rotation.json (Ou et al. 2024), hubble.json (Pantheon+SH0ES), firas.json (COBE/FIRAS), slice.json (SDSS DR18), each with its own source line;
 * S2: GRAVITY 2022, arXiv 2112.07478, table B.1; Cepheids: Benedict et al. 2007, arXiv astro-ph/0612465; the content of the Universe: Planck 2018, arXiv 1807.06209.
 */
import cobe from './firas.json';
import sn from './hubble.json';
import rotation from './rotation.json';

export const G = 6.67e-11;
/** км/с */
export const C = 3e5;
export const M_SUN = 1.99e30;
export const AU = 1.496e11;
export const PC = 3.09e16;
export const YEAR = 3.16e7;
/** св. лет in a parsec (and млн св. лет in Мпк). */
export const LY_PC = 3.26;
/** км/(с·Мпк) */
export const H0 = 70;

// ---- the rotation of the Galaxy: r in тыс. пк, υ in км/с, M in млрд M☉

/** The measured points: r, υ, the error up, the error down. */
export const MEASURED = rotation.observed as [number, number, number, number][];
const VISIBLE = rotation.visible as [number, number][];
/** The mass that holds a star of the speed v on a circle of the radius r: M = υ²r/G (all of it as if at the center). */
export const massInside = (r: number, v: number) => ((v * 1000) ** 2 * r * 1000 * PC) / G / M_SUN / 1e9;
/** The smooth line through the measured points: a straight line fitted round r with Gaussian weights 1,2 тыс. пк wide and the errors, 2 км/с added to each. */
export const measured = (r: number) => {
	let [s, sx, sy, sxx, sxy] = [0, 0, 0, 0, 0];
	for (const [x, y, up, down] of MEASURED) {
		const w = Math.exp(-0.5 * ((x - r) / 1.2) ** 2) / (((up + down) / 2) ** 2 + 4);
		const d = x - r;
		s += w;
		sx += w * d;
		sy += w * y;
		sxx += w * d * d;
		sxy += w * d * y;
	}
	return (sy * sxx - sx * sxy) / (s * sxx - sx * sx);
};
/** What the visible stars and gas alone would give: the table of rotation.json, straight between its values. */
export const visible = (r: number) => {
	const i = Math.min(VISIBLE.length - 1, Math.max(1, VISIBLE.findIndex(([x]) => x >= r)));
	const [[x0, y0], [x1, y1]] = [VISIBLE[i - 1], VISIBLE[i]];
	return y0 + ((y1 - y0) * (r - x0)) / (x1 - x0);
};

// ---- the star S2 round the black hole: а.е., years, км/с

/** T = 16,05 года, a = 1034 а.е., e = 0,884, the nearest point in 2018,38. */
export const S2 = { a: 1034, e: 0.884, T: 16.05, near: 2018.38 };
/** Kepler's equation E − e·sin E = M, bisection: safe at any e < 1. */
const eccentric = (M: number, e: number) => {
	let [lo, hi] = [-Math.PI, Math.PI];
	for (let i = 0; i < 50; i++) {
		const E = (lo + hi) / 2;
		if (E - e * Math.sin(E) < M) lo = E;
		else hi = E;
	}
	return (lo + hi) / 2;
};
/** Where S2 is in the year t: the black hole at (0, 0), the nearest point on +x; r, the angle from the nearest point (rad), the speed. */
export const s2At = (t: number) => {
	const { a, e, T, near } = S2;
	const turn = (t - near) / T;
	const E = eccentric(2 * Math.PI * (turn - Math.round(turn)), e);
	const [x, y] = [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)];
	const r = a * (1 - e * Math.cos(E));
	const v = (Math.sqrt(4 * Math.PI ** 2 * a ** 3 * (2 / r - 1 / a)) / T) * (AU / 1000 / YEAR);
	return { x, y, r, angle: Math.atan2(y, x), v };
};
/** The third law of Kepler with the mass: M in M☉ from a (а.е.) and T (years). */
export const keplerMass = (a: number, T: number) => a ** 3 / T ** 2;

// ---- Cepheids: period in days, luminosity in L☉

export const CEPHEIDS: { name: string; P: number; L: number }[] = [
	{ name: 'RT Возничего', P: 3.73, L: 1240 },
	{ name: 'T Лисички', P: 4.44, L: 1690 },
	{ name: 'FF Орла', P: 4.47, L: 1420 },
	{ name: 'δ Цефея', P: 5.37, L: 2090 },
	{ name: 'Y Стрельца', P: 5.77, L: 2000 },
	{ name: 'X Стрельца', P: 7.01, L: 2540 },
	{ name: 'W Стрельца', P: 7.59, L: 3310 },
	{ name: 'β Золотой Рыбы', P: 9.84, L: 3560 },
	{ name: 'ζ Близнецов', P: 10.15, L: 3500 },
	{ name: 'ℓ Киля', P: 35.55, L: 11800 },
];
/** The line through the ten stars. */
export const cepheidL = (P: number) => 3560 * (P / 10) ** 0.97;
/** The brightness 0 … 1 at the phase of a period, counted from the least one: a quick rise in a quarter of it, a slow fall. */
export const pulse = (phase: number) => {
	const p = phase - Math.floor(phase);
	return p < 0.25 ? (1 - Math.cos((Math.PI * p) / 0.25)) / 2 : (1 + Math.cos(Math.PI * ((p - 0.25) / 0.75) ** 0.8)) / 2;
};
/** The radius of the star against its mean: ±10 %, it grows fastest when the star is brightest. */
export const swell = (phase: number) => 1 + 0.1 * Math.sin(2 * Math.PI * (phase - 0.25));

// ---- redshift and the law of Hubble

/** Supernovae: r in Мпк, υ in км/с. */
export const SUPERNOVAE = sn.r_mpc.map((r, i) => ({ r, v: sn.v_kms[i] }));
/** The slope of the straight line through zero that fits them, км/(с·Мпк). */
export const SLOPE = SUPERNOVAE.reduce((s, q) => s + q.r * q.v, 0) / SUPERNOVAE.reduce((s, q) => s + q.r ** 2, 0);
export const redshift = (seen: number, lab: number) => (seen - lab) / lab;
/** υ = cz, км/с */
export const speedOf = (z: number) => C * z;
/** r = υ/H, Мпк */
export const distanceOf = (v: number) => v / H0;

// ---- expansion: time in млрд лет, distances in parts of today's

export const NOW = 13.8;
/** 1/H in млрд лет for H in км/(с·Мпк), and H for 1/H: 3,0857·10¹⁹ км in Мпк, 3,1557·10¹⁶ с in млрд лет. */
export const inverse = (h: number) => 977.8 / h;
/** Even expansion: distances grow in proportion to the time, H = 1/t. */
export const evenScale = (t: number) => t / NOW;

/** Planck 2018 */
export const PLANCK = { H: 67.4, matter: 0.315, dark: 0.685 };
const { H, matter: m, dark } = PLANCK;
/** The time from today when the distance is a (today 1), by three laws: matter and dark energy; neither; matter alone with today's speed. */
export const FATES = {
	real: (a: number) => ((2 / 3) * (Math.asinh(Math.sqrt(dark / m) * a ** 1.5) - Math.asinh(Math.sqrt(dark / m))) * inverse(H)) / Math.sqrt(dark),
	even: (a: number) => (a - 1) * inverse(H),
	gravity: (a: number) => (2 / 3) * (a ** 1.5 - 1) * inverse(H),
};
/** The distance at which slowing down turns into speeding up: matter pulls half as much as dark energy pushes twice, a³ = Ω_m/(2Ω_Λ). */
export const TURN = (m / (2 * dark)) ** (1 / 3);

// ---- the relic radiation

export const T_CMB = 2.725;
/** COBE: wavelength in мм, brightness per unit of wavelength, I_λ ~ I_ν·ν², the greatest value of the thermal curve 1 (after `scale`). */
export const COBE = cobe.nu_cm.map((n, i) => ({ mm: 10 / n, I: cobe.I_MJy[i] * n * n }));
