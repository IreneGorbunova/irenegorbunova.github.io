/**
 * The rules of «Дифракция и поляризация света» (grade 11), one implementation of each. Pure functions, no DOM.
 * Units: distances on a screen x and the openings a, d in мм, wavelengths in нм, the distance to the screen L in м, angles
 * in degrees where the name ends with Deg, angles between stars in seconds of arc. A `share` is an intensity from 0 to 1.
 *
 * SLIT (far field): share = (sin u/u)², u = πa·sin φ/λ, sin φ = x/√(x² + L²); dark at a·sin φ = kλ, x_k = L·tg φ;
 *   the side bands have 4,7 %, 1,6 %, 0,8 % of the middle.
 * WIRE of the same width: outside the direct beam the pattern of the slit. In the middle the beam of the laser, a Gaussian of
 *   the radius w₀ = 1 мм at the wire, is added; the unit is the middle of the slit's pattern, so the beam is
 *   about λL/a² times brighter there (126 times for 0,1 мм, 633 нм, 2 м).
 * GRATING: d·sin φ = kλ; the slits take 0,15 of the period, so the maximum k has the share sinc²(0,15k) of the middle one:
 *   1; 0,928; 0,737; 0,488; 0,255; 0,090; 0,012.
 * ROUND OPENING of the diameter D: share = [2J₁(z)/z]², z = πDϑ/λ; the first dark ring at 1,22λ/D.
 * ROUND DISC (the bright point in the middle of its shadow): the Fresnel integral over the disc by Babinet's principle.
 * POLARIZATION: an ideal polaroid passes E·cos α, so I = I₀·cos²α.
 *
 * BRIGHTNESS. The patterns of the slit, the wire and of two stars are drawn as boost(share) = share^0,8: the side bands
 * (4,7 % and 1,6 % of the middle) become 8,7 % and 3,7 %. It is the only departure from true brightness; the captions say it.
 * Graphs are linear.
 */
import { bessel1 } from '../interferenciya-voln/interf';
import { VIS, ofSpectrum, ofWave, plus, times, type Rgb } from '../interferenciya-sveta/light';

const RAD = Math.PI / 180;
export const boost = (share: number) => Math.pow(share, 0.8);
/** sin(πs)/(πs). */
export const sinc = (s: number) => (Math.abs(s) < 1e-6 ? 1 : Math.sin(Math.PI * s) / (Math.PI * s));

/**
 * Linear color of a laser line of the wavelength nm where its share is `share`: boost(share), full brightness from 1 on; where the direct beam of the
 * laser falls (tens of times more light) the place is overexposed and turns white.
 */
export const laserLight = (nm: number, share: number): Rgb => {
	const over = 0.85 * Math.min(1, Math.max(0, share - 6) / 12);
	return plus(times(ofWave(nm), boost(Math.min(1, share))), [over, over, over]);
};
/** Exposure of the pictures behind a wire and a hair against those behind a slit: the side bands count there, not the middle. */
export const WIRE_EXPOSURE = 3;

/** The three lasers of the chapter. */
export const LASERS = [
	{ nm: 633, name: 'Красный' },
	{ nm: 532, name: 'Зелёный' },
	{ nm: 405, name: 'Фиолетовый' },
] as const;

// ------------------------------------------------------------------------------------------------ slit and wire
/** sin φ of the direction to the place x (мм) of a screen L (м) away. */
export const sinTo = (x: number, L: number) => x / Math.hypot(x, L * 1e3);
/** x = L·tg φ (мм) for a given sin φ; Infinity when there is no such direction. */
export const placeOf = (sin: number, L: number) => (Math.abs(sin) >= 1 ? Infinity : (L * 1e3 * sin) / Math.sqrt(1 - sin * sin));
/** Path difference of the two edges of the slit in wavelengths: a·sin φ/λ. */
const edges = (x: number, a: number, nm: number, L: number) => (a * 1e6 * sinTo(x, L)) / nm;
export const slitShare = (x: number, a: number, nm: number, L: number) => sinc(edges(x, a, nm, L)) ** 2;
/** The k-th dark place of the slit, мм from the middle. */
export const slitMin = (k: number, a: number, nm: number, L: number) => placeOf((k * nm) / (a * 1e6), L);
/** Radius of the laser's beam (мм) L м behind the wire: w₀√(1 + (λL/πw₀²)²), w₀ = 1 мм. */
export const beamRadius = (nm: number, L: number) => Math.hypot(1, (nm * 1e-6 * L * 1e3) / Math.PI);
/**
 * The wire in the beam: the light of the slit's pattern and of the beam, the unit is the middle of the slit's own pattern. The fringes
 * where the two overlap, at 2–3 мм from the middle, are narrower than 1 мм; only their mean is left.
 */
export const wireShare = (x: number, a: number, nm: number, L: number) => {
	const lamL = nm * 1e-6 * L * 1e3; // мм²
	const w = beamRadius(nm, L);
	return slitShare(x, a, nm, L) + (lamL / (a * a * w)) * Math.exp(-2 * (x / w) ** 2);
};
/** Thickness (мм) from the k-th dark place x: a = kλ/sin φ, for small angles kλL/x. */
export const widthFrom = (k: number, x: number, nm: number, L: number) => (k * nm * 1e-6) / sinTo(x, L);

// ------------------------------------------------------------------------------------------------ grating
/** The part of the period that a slit takes. */
export const FILL = 0.15;
export const orderShare = (k: number) => sinc(FILL * k) ** 2;
/** Period (мм) of a grating with n lines on 1 мм. */
export const period = (n: number) => 1 / n;
/** The place of the maximum k, мм from the middle. */
export const maximum = (k: number, d: number, nm: number, L: number) => placeOf((k * nm) / (d * 1e6), L);
/** N slits: share of the main maximum at s = d·sin φ/λ, [sin Nπs/(N sin πs)]²·sinc²(0,15s). */
export const slitsShare = (N: number, s: number) => {
	const q = Math.sin(Math.PI * s);
	const many = Math.abs(q) < 1e-7 ? 1 : Math.sin(N * Math.PI * s) / (N * q);
	return many * many * orderShare(s);
};
/** Width of a line on the screen at half of its height, мм: the image of the beam. */
export const LINE = 3;
const line = (dx: number, w = LINE) => Math.exp(-Math.LN2 * ((2 * dx) / w) ** 2);
/** One laser behind the grating: the maxima, each a rounded line of the width w мм. */
export const gratingShare = (x: number, d: number, nm: number, L: number, w = LINE) => {
	const k0 = Math.round((d * 1e6 * sinTo(x, L)) / nm);
	let s = 0;
	for (let k = k0 - 1; k <= k0 + 1; k++) {
		const xk = maximum(k, d, nm, L);
		if (Number.isFinite(xk)) s += orderShare(k) * line(x - xk, w);
	}
	return Math.min(1, s);
};
/** Linear color of a piece of white light 1 нм wide around nm. */
const PER_NM: Rgb[] = [];
export const pieceOfWhite = (nm: number): Rgb => {
	if (nm < VIS[0] || nm > VIS[1]) return [0, 0, 0];
	const i = Math.round(nm) - VIS[0];
	return (PER_NM[i] ??= times(ofSpectrum((v) => Math.max(0, 1 - Math.abs(v - (VIS[0] + i)) / 5)), 1 / 5));
};
/**
 * White light behind the grating on −X … X мм: at each place every order k brings the wavelength d·sin φ/k with the density
 * |dλ/dx|, the orders are added and the picture is blurred by the width of the line. One exposure for the whole screen: the
 * brightest place of the side spectra has full brightness; the middle, all colors in one line, is overexposed.
 */
export const whiteGrating = (d: number, L: number, X: number, step = 0.5) => {
	const n = Math.round((2 * X) / step) + 1;
	const z = L * 1e3;
	const raw: Rgb[] = [];
	for (let i = 0; i < n; i++) {
		const x = Math.abs(-X + i * step);
		let c: Rgb = [0, 0, 0];
		const path = d * 1e6 * sinTo(x, L); // d·sin φ, нм
		const dens = (d * 1e6 * z * z) / Math.pow(x * x + z * z, 1.5); // its change per мм of the screen
		for (let k = Math.max(1, Math.ceil(path / VIS[1])); k <= path / VIS[0]; k++) c = plus(c, times(pieceOfWhite(path / k), (orderShare(k) * dens) / k));
		raw.push(c);
	}
	const half = Math.ceil((1.5 * LINE) / step);
	const ker = Array.from({ length: 2 * half + 1 }, (_, j) => line((j - half) * step) * step);
	let hi = 0;
	const out = raw.map((_, i) => {
		let c: Rgb = [0, 0, 0];
		for (let j = -half; j <= half; j++) if (raw[i + j]) c = plus(c, times(raw[i + j], ker[j + half]));
		hi = Math.max(hi, ...c);
		return c;
	});
	return (x: number): Rgb => {
		const u = (x + X) / step;
		const i = Math.min(n - 2, Math.max(0, Math.floor(u)));
		const mid = line(x);
		return times(plus(plus(times(out[i], i + 1 - u), times(out[i + 1], u - i)), [mid, mid, mid]), 1 / hi);
	};
};

/**
 * A far white lamp seen through a woven cloth, two crossed gratings of the period d (мм), the gap open·d: linear color at the angles
 * (X, Y) in minutes of arc, on a square of n × n cells ±half minutes wide. The spot (kx, ky) of the wavelength λ stands at (kxλ/d, kyλ/d) and has
 * the share sinc²(open·kx)·sinc²(open·ky); every spot is the lamp itself, about 1,5′. Without the cloth only the middle is left.
 */
export const clothSpots = (n: number, half: number, exposure: number, cloth = true, d = 0.2, open = 0.4, lamp = 0.65) => {
	const out = new Float32Array(3 * n * n);
	const cell = (2 * half) / n;
	const reach = Math.ceil((3 * lamp) / cell);
	const K = cloth ? 2 : 0;
	const step = 5;
	for (let nm = VIS[0]; nm <= VIS[1]; nm += step) {
		const c = times(pieceOfWhite(nm), step * exposure);
		const shift = ((nm * 1e-6) / d / RAD) * 60; // minutes of arc
		for (let kx = -K; kx <= K; kx++)
			for (let ky = -K; ky <= K; ky++) {
				const share = (sinc(open * kx) * sinc(open * ky)) ** 2;
				const [i0, j0] = [(kx * shift + half) / cell, (ky * shift + half) / cell];
				for (let j = Math.floor(j0) - reach; j <= j0 + reach; j++)
					for (let i = Math.floor(i0) - reach; i <= i0 + reach; i++) {
						if (i < 0 || j < 0 || i >= n || j >= n) continue;
						const g = share * Math.exp(-(((i + 0.5 - i0) ** 2 + (j + 0.5 - j0) ** 2) * cell * cell) / (2 * lamp * lamp));
						for (let q = 0; q < 3; q++) out[3 * (j * n + i) + q] += c[q] * g;
					}
			}
	}
	return (i: number, j: number): Rgb => [out[3 * (j * n + i)], out[3 * (j * n + i) + 1], out[3 * (j * n + i) + 2]];
};

// ------------------------------------------------------------------------------------------------ round opening
/** One second of arc, rad. */
export const SEC = RAD / 3600;
/** [2J₁(z)/z]². */
export const airy = (z: number) => {
	const a = Math.abs(z);
	return a < 1e-4 ? 1 : ((2 * bessel1(a)[0]) / a) ** 2;
};
/** Share of light of one star at the angle t″ from it, the opening D мм. */
export const starShare = (t: number, D: number, nm: number) => airy((Math.PI * D * 1e6 * t * SEC) / nm);
/** Radius of the bright spot of a star = the least angle still resolved, 1,22λ/D, in seconds of arc. */
export const spotRadius = (D: number, nm: number) => (1.22 * nm) / (D * 1e6) / SEC;

/** J₀(z) = (1/π)∫₀^π cos(z·sin θ)dθ by 48 places (exact for z < 45). */
const bessel0 = (z: number) => {
	let s = 0;
	for (let i = 0; i < 48; i++) s += Math.cos(z * Math.sin(((i + 0.5) * Math.PI) / 48));
	return s / 48;
};
/**
 * The shadow of a round disc of the radius R мм on a screen L м away in parallel light: I(r) on 0 … rmax against the light
 * without the disc, |1 + (ik/L)·e^(ikr²/2L)·∫₀ᴿ e^(ikρ²/2L)·J₀(kρr/L)·ρ dρ|². In the middle it is exactly 1.
 */
export const discShadow = (R: number, nm: number, L: number, rmax: number, n = 240) => {
	const kL = (2 * Math.PI) / (nm * 1e-6 * L * 1e3); // k/L, 1/мм²
	const M = 160;
	const tab = Array.from({ length: n + 1 }, (_, i) => {
		const r = (rmax * i) / n;
		let [re, im] = [0, 0];
		for (let j = 0; j < M; j++) {
			const p = ((j + 0.5) * R) / M;
			const v = bessel0(kL * p * r) * p * (R / M);
			re += v * Math.cos((kL * p * p) / 2);
			im += v * Math.sin((kL * p * p) / 2);
		}
		const [c, s] = [Math.cos((kL * r * r) / 2), Math.sin((kL * r * r) / 2)];
		return (1 - kL * (c * im + s * re)) ** 2 + (kL * (c * re - s * im)) ** 2;
	});
	return (r: number) => {
		const u = (r / rmax) * n;
		const i = Math.min(n - 1, Math.floor(u));
		return tab[i] + (tab[i + 1] - tab[i]) * (u - i);
	};
};

// ------------------------------------------------------------------------------------------------ polarization
/** Part of the amplitude that passes a polaroid turned by α from the plane of the oscillations. */
export const passed = (alphaDeg: number) => Math.cos(alphaDeg * RAD);
export const malus = (alphaDeg: number) => passed(alphaDeg) ** 2;
/** Crossed polaroids with a third one between them at α from the first: cos²α·cos²(90° − α). */
export const malusThree = (alphaDeg: number) => malus(alphaDeg) * malus(90 - alphaDeg);
/** A bent strip between crossed polaroids: path difference (нм) of its two waves at the relative place u = −1 … 1 along, v = −1 … 1 across. */
export const bendPath = (u: number, v: number, force: number, max = 1600) => max * Math.abs(v) * Math.max(0, 1 - Math.abs(u)) * force;
/** Share of the light of the wavelength nm that such a place passes. */
export const bendShare = (path: number, nm: number) => Math.sin((Math.PI * path) / nm) ** 2;
/** Wavelength (нм) that a reflecting grating of the period d мкм sends to the eye: lamp and eye at ±view° from the vertical, the card tilted. */
export const cardWave = (tiltDeg: number, d = 1.2, view = 20) => d * 1e3 * 2 * Math.cos(view * RAD) * Math.sin(tiltDeg * RAD);
