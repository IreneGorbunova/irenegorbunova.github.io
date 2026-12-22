/**
 * The rules of «Интерференция и дифракция волн. Стоячие волны» (grade 11), one implementation of each. Pure functions, no
 * DOM; any consistent units (the models use cm and s in the ripple tank, m and s elsewhere). The travelling wave itself
 * comes from «Механические волны» (wave.ts): y = A·cos ω(t − x/υ).
 *
 * A steady field is stored as a complex number u = re + i·im whose value at the moment t is Re(u·e^(−iωt)) =
 * re·cos ωt + im·sin ωt, so a wave that has run the distance d is e^(ikd). An animation only turns the phase ωt.
 */
import { TAU, displacement, type Wave } from '../mehanicheskie-volny/wave';

export { TAU, displacement, wavelength, phaseDifference, sphericalAmplitude, type Wave } from '../mehanicheskie-volny/wave';

// ------------------------------------------------------------------------------------------------ two sources
/** Path difference Δd = |d₂ − d₁|. */
export const pathDifference = (d1: number, d2: number) => Math.abs(d2 - d1);
/** Order of interference Δd/λ: a whole number in a maximum, a half-integer in a minimum (sources in phase). */
export const order = (d1: number, d2: number, lambda: number) => pathDifference(d1, d2) / lambda;
/** Amplitude of the sum of two oscillations of one frequency: √(a₁² + a₂² + 2a₁a₂·cos Δφ). */
export const resultant = (a1: number, a2: number, dphi: number) => Math.sqrt(Math.max(0, a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(dphi)));
/** Amplitude of a circular wave on water, 1 at the distance r0: √(r0/r) (energy ~ A² shared by a circle 2πr). Not above its value at rmin. */
export const circularAmplitude = (r: number, r0 = 1, rmin = 0.4) => Math.sqrt(r0 / Math.max(r, rmin));

/** How the two vibrators of the tank work: in phase, in antiphase, or with ν₂ = 1,15 ν₁. */
export type SourceMode = 'in' | 'anti' | 'diff';
export const DIFF_RATIO = 1.15;
/** Phase of the second source against the first at t = 0, rad. */
export const sourcePhase = (mode: SourceMode) => (mode === 'anti' ? Math.PI : 0);
/** What happens at a point of order Δd/λ: a maximum or a minimum within 0,07 of the exact order, else in between; no steady picture for different frequencies. */
export const verdict = (ord: number, mode: SourceMode): 'max' | 'min' | 'mid' | 'beat' => {
	if (mode === 'diff') return 'beat';
	const f = ord - Math.floor(ord);
	const whole = Math.min(f, 1 - f) <= 0.07 + 1e-9;
	const half = Math.abs(f - 0.5) <= 0.07 + 1e-9;
	if (mode === 'anti') return half ? 'max' : whole ? 'min' : 'mid';
	return whole ? 'max' : half ? 'min' : 'mid';
};
/** Path differences of the lines of maxima that lie between two sources b apart: kλ (in phase) or (2k + 1)λ/2 (antiphase), below b. */
export const maximaDifferences = (b: number, lambda: number, mode: SourceMode) => {
	const out: number[] = [];
	if (mode === 'diff') return out;
	for (let d = mode === 'anti' ? lambda / 2 : 0; d < b - 1e-9; d += lambda) out.push(d);
	return out;
};
/**
 * Points of the line |d₂ − d₁| = delta (a branch of a hyperbola with the foci at (0, ±b/2)), from the source line outward:
 * X = √(c² − a²)·sinh u to both sides, Y = ±a·cosh u with a = delta/2, c = b/2; |X| ≤ xmax.
 */
export const maximaLine = (b: number, delta: number, side: 1 | -1, xmin: number, xmax: number, n = 60): [number, number][] => {
	const a = delta / 2;
	const e = Math.sqrt((b * b) / 4 - a * a);
	const u1 = Math.asinh(xmin / e);
	const u2 = Math.asinh(xmax / e);
	return Array.from({ length: n + 1 }, (_, i) => {
		const u = u1 + ((u2 - u1) * i) / n;
		return [e * Math.sinh(u), side * a * Math.cosh(u)];
	});
};

// ------------------------------------------------------------------------------------------------ pulses on a cord
/** A smooth hump of unit height and width w: (1 + cos(2πξ/w))/2 for |ξ| < w/2, zero outside. */
export const hump = (xi: number, w: number) => (Math.abs(xi) < w / 2 ? (1 + Math.cos((TAU * xi) / w)) / 2 : 0);
/** Sign of a reflected wave: −1 at a fixed end (antiphase), +1 at a free end (in phase). */
export type End = 'fixed' | 'free';
export const reflection = (end: End) => (end === 'fixed' ? -1 : 1);
/**
 * A wave running toward the end of a cord at x = L and the wave reflected there. `f(s, t)` is the incoming wave as a
 * function of the distance s from the source; the reflected one at x has run 2L − x (the method of images).
 */
export const withReflection = (f: (s: number, t: number) => number, L: number, end: End, x: number, t: number) => {
	const y1 = f(x, t);
	const y2 = reflection(end) * f(2 * L - x, t);
	return { y1, y2, y: y1 + y2 };
};
/** The wave of a vibrator that starts from rest at t = 0: A·sin ω(t − s/υ) behind the front s = υt, zero ahead of it. */
export const startedWave = (w: Wave) => (s: number, t: number) => (s > w.v * t ? 0 : displacement(w, s, t - w.T / 4));

/** Amplitude of a standing wave at the distance s from the end: 2A|sin(2πs/λ)| (fixed), 2A|cos(2πs/λ)| (free). */
export const standingAmplitude = (A: number, lambda: number, end: End, s: number) => 2 * A * Math.abs(end === 'fixed' ? Math.sin((TAU * s) / lambda) : Math.cos((TAU * s) / lambda));
/** Distances of the nodes from the end, 0…L: nλ/2 at a fixed end, λ/4 + nλ/2 at a free one. The antinodes are the nodes of the other end. */
export const nodesFromEnd = (lambda: number, end: End, L: number) => {
	const out: number[] = [];
	for (let s = end === 'fixed' ? 0 : lambda / 4; s <= L + 1e-9; s += lambda / 2) out.push(s);
	return out;
};

// ------------------------------------------------------------------------------------------------ a string with a vibrator
/** Damping of the string: γl, the same for every length. */
export const GAMMA_L = 0.05;
/**
 * Steady forced oscillations of a string of length l, one end driven as a·cos ωt, the other fixed: the complex
 * amplitude at the distance s from the fixed end, a·sin(κs)/sin(κl), κ = 2πν/υ − iγ (the value at t is Re(Y·e^(iωt))).
 */
export const stringShape = (a: number, nu: number, v: number, l: number, s: number) => {
	const kk = (TAU * nu) / v;
	const g = GAMMA_L / l;
	const sinC = (z: number) => [Math.sin(kk * z) * Math.cosh(g * z), -Math.cos(kk * z) * Math.sinh(g * z)];
	const [nr, ni] = sinC(s);
	const [dr, di] = sinC(l);
	const m = dr * dr + di * di;
	return { re: (a * (nr * dr + ni * di)) / m, im: (a * (ni * dr - nr * di)) / m };
};
/** Largest amplitude on the string: in the antinodes when there is one, else at the vibrator. */
export const stringAmplitude = (a: number, nu: number, v: number, l: number, n = 400) => {
	let m = 0;
	for (let i = 0; i <= n; i++) {
		const y = stringShape(a, nu, v, l, (l * i) / n);
		m = Math.max(m, Math.hypot(y.re, y.im));
	}
	return m;
};
/** Number of half-waves on the length l: l/(λ/2) = 2lν/υ. */
export const halfWaves = (l: number, nu: number, v: number) => (2 * l * nu) / v;
/** Own frequencies of a string fixed at both ends: ν_n = nυ/(2l). */
export const stringFrequency = (n: number, v: number, l: number) => (n * v) / (2 * l);

// ------------------------------------------------------------------------------------------------ diffraction
/** J₁(z) and Y₁(z) for z > 0: the rational approximations of Numerical Recipes (bessj1, bessy1), error below 1e−7. */
export const bessel1 = (z: number): [number, number] => {
	if (z < 8) {
		const y = z * z;
		const j = (z * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))))) / (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))));
		const n = z * (-0.4900604943e13 + y * (0.127527439e13 + y * (-0.5153438139e11 + y * (0.7349264551e9 + y * (-0.4237922726e7 + y * 0.8511937935e4)))));
		const d = 0.249958057e14 + y * (0.4244419664e12 + y * (0.3733650367e10 + y * (0.2245904002e8 + y * (0.102042605e6 + y * (0.3549632885e3 + y)))));
		return [j, n / d + 0.636619772 * (j * Math.log(z) - 1 / z)];
	}
	const q = 8 / z;
	const y = q * q;
	const xx = z - 2.356194491;
	const p = 1 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * -0.240337019e-6)));
	const r = 0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6)));
	const m = Math.sqrt(0.636619772 / z);
	const c = Math.cos(xx);
	const s = Math.sin(xx);
	return [m * (c * p - q * s * r), m * (s * p + q * c * r)];
};

export type Complex = [number, number];
/**
 * The field at the distance x behind a gap (or an obstacle) in a line across a plane wave of amplitude 1, phase 0 at the
 * line: the 2-D Rayleigh–Sommerfeld integral u(x, y) = (ik/2)∫H₁⁽¹⁾(kr)·(x/r)dy′ over the gap |y′| < a/2.
 * The kernel depends on y − y′ only, so one running integral C(s) = ∫₀ˢ serves every y and every width:
 * u = C(y + a/2) − C(y − a/2). C is built once by Simpson's rule on steps ≤ λ/12 (finer near s = 0 when x is small)
 * and read by cubic Hermite interpolation. Behind an obstacle: the plane wave e^(ikx) minus the field of the gap.
 */
export const screenColumn = (lambda: number, x: number, smax: number) => {
	const k = TAU / lambda;
	const g = (s: number): Complex => {
		const r = Math.hypot(x, s);
		const [j, y] = bessel1(k * r);
		const m = (k / 2) * (x / r);
		return [-m * y, m * j];
	};
	const S = [0];
	const G: Complex[] = [g(0)];
	const C: Complex[] = [[0, 0]];
	for (let s = 0; s < smax; ) {
		const h = Math.min(lambda / 12, Math.max(x, s) / 4);
		const m = g(s + h / 2);
		const e = g(s + h);
		const [b, c] = [G[G.length - 1], C[C.length - 1]];
		s += h;
		S.push(s);
		G.push(e);
		C.push([c[0] + (h / 6) * (b[0] + 4 * m[0] + e[0]), c[1] + (h / 6) * (b[1] + 4 * m[1] + e[1])]);
	}
	const at = (s0: number): Complex => {
		const s = Math.min(Math.abs(s0), S[S.length - 1]);
		let lo = 0;
		let hi = S.length - 1;
		while (hi - lo > 1) {
			const mid = (lo + hi) >> 1;
			if (S[mid] <= s) lo = mid;
			else hi = mid;
		}
		const h = S[hi] - S[lo];
		const t = (s - S[lo]) / h;
		const h00 = (1 + 2 * t) * (1 - t) * (1 - t);
		const h10 = t * (1 - t) * (1 - t);
		const h01 = t * t * (3 - 2 * t);
		const h11 = t * t * (t - 1);
		const sg = s0 < 0 ? -1 : 1;
		const v = (i: 0 | 1) => sg * (h00 * C[lo][i] + h10 * h * G[lo][i] + h01 * C[hi][i] + h11 * h * G[hi][i]);
		return [v(0), v(1)];
	};
	const gap = (y: number, a: number): Complex => {
		const p = at(y + a / 2);
		const q = at(y - a / 2);
		return [p[0] - q[0], p[1] - q[1]];
	};
	const obstacle = (y: number, a: number): Complex => {
		const u = gap(y, a);
		return [Math.cos(k * x) - u[0], Math.sin(k * x) - u[1]];
	};
	return { gap, obstacle };
};
/** Amplitude at one point (x > 0 behind the line, y across), in parts of the incoming wave. */
export const screenAmplitude = (kind: 'gap' | 'obstacle', lambda: number, a: number, x: number, y: number) => Math.hypot(...screenColumn(lambda, x, Math.abs(y) + a / 2 + lambda / 10)[kind](y, a));
/**
 * Amplitude beyond the edge of a wide screen in parts of the free wave: the engineering approximation for one knife edge,
 * J = 6,9 + 20·lg(√((v − 0,1)² + 1) + v − 0,1) dB, v = ±2√(δ/λ), δ the detour over the edge (v < 0 in the line of sight).
 */
export const edgeAmplitude = (detour: number, lambda: number, inShadow: boolean) => {
	const v = (inShadow ? 2 : -2) * Math.sqrt(Math.max(0, detour) / lambda);
	if (v <= -0.78) return 1;
	return 10 ** (-(6.9 + 20 * Math.log10(Math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1)) / 20);
};
/** How the wave goes on by a/λ: ≥ 4 almost straight, above 1,5 noticeably into the shadow, else round the edges to all sides. */
export const diffractionKind = (a: number, lambda: number): 'straight' | 'some' | 'round' => (a / lambda >= 4 - 1e-9 ? 'straight' : a / lambda > 1.5 + 1e-9 ? 'some' : 'round');

// ------------------------------------------------------------------------------------------------ the rest
/** Amplitude behind a slit turned by α from the plane of the oscillations: A·cos α. */
export const slitAmplitude = (A: number, alphaDeg: number) => A * Math.abs(Math.cos((alphaDeg * Math.PI) / 180));
/** Shape of the oscillations of a free square plate (0 ≤ x, y ≤ 1), approximately: cos πx·cos 3πy − cos 3πx·cos πy. Zero on the diagonals and the medians. */
export const chladni = (x: number, y: number) => Math.cos(Math.PI * x) * Math.cos(3 * Math.PI * y) - Math.cos(3 * Math.PI * x) * Math.cos(Math.PI * y);
/** Gradient of `chladni`. */
export const chladniSlope = (x: number, y: number): [number, number] => {
	const [px, py] = [Math.PI * x, Math.PI * y];
	return [Math.PI * (-Math.sin(px) * Math.cos(3 * py) + 3 * Math.sin(3 * px) * Math.cos(py)), Math.PI * (-3 * Math.cos(px) * Math.sin(3 * py) + Math.cos(3 * px) * Math.sin(py))];
};
/**
 * A group of rings on deep water at the time τ after the splash: crests run with the phase speed c, the smooth group of
 * them (Gaussian, half-width w) with the speed u < c, so crests are born at the inner edge and vanish at the outer one.
 */
export const ringGroup = (r: number, tau: number, lambda: number, c: number, u: number, w: number) => Math.exp(-(((r - u * tau) / w) ** 2)) * Math.cos((TAU * (r - c * tau)) / lambda);
