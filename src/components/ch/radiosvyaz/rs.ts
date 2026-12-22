/**
 * Physics of «Радиосвязь. Радиолокация» (grade 11). SI units unless a name says otherwise. Pure functions, no DOM; each
 * rule of the chapter lives here once and every model calls it.
 *
 * Constants of the chapter: c = 3·10⁸ м/с, the Earth's radius R_З = 6370 км.
 */
import { omegaLC, TAU } from '../elektromagnitnye-kolebaniya/emk';
import { rng } from '../g7/kit';

export const C0 = 3e8; // м/с
export const R_EARTH = 6370e3; // м

// ---------- line of sight ----------
/** Distance from the top of a mast of height h (м) to its horizon, м: d = √(2Rh) (h ≪ R; the refraction of air left out). */
export const horizon = (h: number) => Math.sqrt(2 * R_EARTH * h);
/** How far the round surface drops below the tangent plane at the distance x (м) from the point of touching: x²/(2R). */
export const drop = (x: number) => (x * x) / (2 * R_EARTH);

// ---------- propagation over the round Earth, one reflecting layer ----------
export const H_LAYER = 300e3; // м, the reflecting layer
export const D_LAYER: [number, number] = [60e3, 90e3]; // м, the absorbing layer, by day only
/** Highest frequency that the layer returns at vertical incidence, Гц: 8 МГц by day, 5 МГц at night (typical values). */
export const NU_CRIT = { day: 8e6, night: 5e6 } as const;

export type Band = 'long' | 'medium' | 'short' | 'vhf';
export type Sky = keyof typeof NU_CRIT;
/** The four stations: wavelength, м, and how far the wave that runs along the ground is heard, м (approximate). */
export const BANDS: Record<Band, { lambda: number; ground: number }> = {
	long: { lambda: 1500, ground: 1500e3 },
	medium: { lambda: 300, ground: 500e3 },
	short: { lambda: 25, ground: 100e3 },
	vhf: { lambda: 3, ground: horizon(300) }, // straight, from a mast of 300 м: 61,8 км
};
export const frequency = (lambda: number) => C0 / lambda;

/** Angle of incidence on the layer (from the vertical there) of a ray that leaves the ground at the elevation β, rad. */
export const layerAngle = (beta: number) => Math.asin((R_EARTH * Math.cos(beta)) / (R_EARTH + H_LAYER));
/** Angle at the Earth's center from the start of a ray to the point where it meets the height h, rad. */
export const centralAngle = (beta: number, h: number) => Math.PI / 2 - beta - Math.asin((R_EARTH * Math.cos(beta)) / (R_EARTH + h));
/** Length along the ground of one hop «ground – layer – ground», м. */
export const hop = (beta: number) => 2 * R_EARTH * centralAngle(beta, H_LAYER);
/** Is a ray of frequency ν with the elevation β returned by the layer: ν cos φ ≤ ν_к. */
export const isReturned = (nu: number, beta: number, sky: Sky) => nu * Math.cos(layerAngle(beta)) <= NU_CRIT[sky];
/** The elevation of the ray whose single hop has the length d, rad (hop() falls as β grows; bisection). */
export const elevationFor = (d: number) => {
	let a = 0;
	let b = Math.PI / 2;
	for (let k = 0; k < 60; k++) {
		const m = (a + b) / 2;
		if (hop(m) > d) a = m;
		else b = m;
	}
	return (a + b) / 2;
};
/** What happens to the sky wave of a band: not considered, absorbed below, gone into space, or returned. */
export const skyFate = (band: Band, beta: number, sky: Sky): 'none' | 'absorbed' | 'space' | 'returned' => {
	if (band === 'long') return 'none';
	if (band === 'medium' && sky === 'day') return 'absorbed';
	return isReturned(frequency(BANDS[band].lambda), beta, sky) ? 'returned' : 'space';
};
/** The nearest place where the wave returned by the layer lands, м (Infinity: it never does; 0: everywhere). */
export const skipDistance = (band: Band, sky: Sky) => {
	const nu = frequency(BANDS[band].lambda);
	if (skyFate(band, 0, sky) !== 'returned') return Infinity;
	if (nu <= NU_CRIT[sky]) return 0;
	const phi = Math.acos(NU_CRIT[sky] / nu); // the steepest ray that still returns
	return hop(Math.acos((Math.sin(phi) * (R_EARTH + H_LAYER)) / R_EARTH));
};
/** What a receiver at the distance d (м) hears. */
export const heard = (band: Band, sky: Sky, d: number): 'ground' | 'sky' | 'none' => (d <= BANDS[band].ground ? 'ground' : d >= skipDistance(band, sky) ? 'sky' : 'none');

// ---------- the crystal receiver ----------
/** Natural frequency of a circuit, Гц: ν₀ = 1/(2π√(LC)). */
export const nuLC = (L: number, C: number) => omegaLC(L, C) / TAU;
/** Response of a circuit of quality Q tuned to ν₀ to a station of frequency ν, in parts of the response in tune. */
export const response = (nu: number, nu0: number, Q: number) => 1 / Math.sqrt(1 + Q * Q * (nu / nu0 - nu0 / nu) ** 2);

// ---------- amplitude modulation and detection ----------
export const AM = {
	carrier: 20e3, // Гц, on the drawing (real ones are ≥ 150 кГц)
	load: 10e3, // Ом, the headphones
	dt: 1e-6, // с, 50 steps in a period of the carrier
	settle: 5e-3, // с, more than three times the longest RC (1,5 мс): the start has died out
	window: 2.5e-3, // с, what the oscilloscopes show
} as const;
/** The sound-frequency signal of the microphone, in parts of the carrier's amplitude: s = m sin 2πν_з t. */
export const sound = (m: number, nuS: number, t: number) => m * Math.sin(TAU * nuS * t);
export const carrier = (t: number) => Math.cos(TAU * AM.carrier * t);
/** The modulated signal, amplitude of the carrier 1: u = (1 + s) cos 2πν_н t. */
export const modulated = (m: number, nuS: number, t: number) => (1 + sound(m, nuS, t)) * carrier(t);

export type Detector = { diode: boolean; C: number }; // C in Ф, 0: no capacitor
/**
 * The voltage on the headphones for a detector: without a diode u itself; an ideal diode passes the positive halves;
 * with a capacitor it charges at once and discharges through the load, v = max(u, v·e^(−dt/RC)).
 * Runs `settle` before the window and as long as five windows' worth of whole sound periods for the Fourier sums
 * (5 мс: whole periods for any multiple of 200 Гц). Returns the samples of the window and the amplitudes at ν_з and
 * 2ν_з in parts of the carrier's amplitude.
 */
export const detect = (m: number, nuS: number, det: Detector) => {
	const k = det.C > 0 ? Math.exp(-AM.dt / (AM.load * det.C)) : 0;
	const nSettle = Math.round(AM.settle / AM.dt);
	const nFour = Math.round(5e-3 / AM.dt);
	const nWin = Math.round(AM.window / AM.dt);
	const out: number[] = [];
	const f = [0, 0, 0, 0];
	let v = 0;
	for (let i = 0; i < nSettle + nFour; i++) {
		const t = i * AM.dt;
		const u = modulated(m, nuS, t);
		v = !det.diode ? u : Math.max(u, det.C > 0 ? v * k : 0);
		if (i < nSettle) continue;
		if (i - nSettle <= nWin) out.push(v);
		const w = TAU * nuS * t;
		f[0] += v * Math.cos(w);
		f[1] += v * Math.sin(w);
		f[2] += v * Math.cos(2 * w);
		f[3] += v * Math.sin(2 * w);
	}
	return { out, a1: (2 * Math.hypot(f[0], f[1])) / nFour, a2: (2 * Math.hypot(f[2], f[3])) / nFour };
};
/** Mean over one period of the carrier around each sample: what the slow membrane of the headphones follows. */
export const slowPart = (v: number[]) => {
	const half = Math.round(0.5 / AM.carrier / AM.dt);
	const sum = [0];
	for (const x of v) sum.push(sum[sum.length - 1] + x);
	return v.map((_, i) => {
		const a = Math.min(Math.max(0, i - half), v.length - 2 * half);
		return (sum[a + 2 * half] - sum[a]) / (2 * half);
	});
};

// ---------- radar ----------
/** Time from the pulse to its echo from the distance R, с: t = 2R/c. */
export const echoTime = (R: number) => (2 * R) / C0;
/** Distance by the time of the echo, м: R = ct/2 (also R_max for t = T and R_min for t = τ). */
export const echoRange = (t: number) => (C0 * t) / 2;
/** Where the echo stands on a screen that starts anew with every pulse (period T), and whether it can be told apart. */
export const onScreen = (R: number, T: number, tau: number) => {
	const t = echoTime(R);
	const late = Math.floor(t / T + 1e-9); // how many pulses have gone since
	const ts = Math.max(0, t - late * T);
	return { t, ts, late, merged: ts < tau - 1e-12 };
};
/** Shift of the frequency of the wave reflected by a target that comes nearer at υ (м/с; negative: it goes away), Гц. */
export const dopplerShift = (nu: number, v: number) => (2 * v * nu) / C0;

// ---------- noise ----------
/** n repeatable normal numbers (mean 0, spread 1) for a seed: Box and Muller's transformation of uniform ones. */
export const normals = (n: number, seed: number) => {
	const r = rng(seed);
	return Array.from({ length: n }, () => {
		const u = 1 - r(); // 0 < u ≤ 1
		return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r());
	});
};
/** A digital receiver: 1 above the threshold, 0 below. */
export const THRESHOLD = 0.5;
export const digit = (u: number) => (u > THRESHOLD ? 1 : 0);
