/**
 * The oscillator shared by the grade-11 chapters «Механические колебания» and «Электромагнитные колебания. Переменный
 * ток»: one linear oscillator x'' = −ω0²·x − 2β·x' + f0·cos(Ω·t), in any units.
 *
 * Mechanics: x is the displacement (m), ω0 = √(k/m) or √(g/l), β = r/(2m) for a friction force −r·υ, f0 = F0/m.
 * Circuit: x is the charge q of the capacitor (Кл), ω0 = 1/√(LC), β = R/(2L), f0 = ε0/L for a source ε0·cos(Ωt).
 *
 * Closed forms (school course and their textbook solutions):
 *   free:   x = A·cos(ω0·t + φ0), υ = −ω0·A·sin(ω0·t + φ0), a = −ω0²·x; T = 2π/ω0
 *   damped: x = A·e^(−βt)·cos(ω1·t + φ0), ω1 = √(ω0² − β²) for β < ω0
 *   forced, steady state: x = X·cos(Ω·t − δ), X = f0 / √((ω0² − Ω²)² + (2βΩ)²), tg δ = 2βΩ / (ω0² − Ω²)
 * The numerical step is the Runge–Kutta step of the grade-9 pendulum chapter (ch/mayatnik/physics.ts), not a copy.
 * Pure functions, no DOM: safe to import from any model.
 */
import { rk4t } from '../mayatnik/physics';

export { periodSpring, periodString, largeAngleFactor, rk4, rk4t } from '../mayatnik/physics';

export const TAU = 2 * Math.PI;

/** Parameters of one linear oscillator. */
export interface Osc {
	/** Natural (own) angular frequency ω0, 1/s. */
	w0: number;
	/** Damping coefficient β, 1/s (0 for free oscillations). */
	beta?: number;
	/** Amplitude of the driving force per unit mass (or ε0/L), x-units/s² (0 for no driving). */
	f0?: number;
	/** Angular frequency Ω of the driving force, 1/s. */
	W?: number;
}

/** State of an oscillator: time, coordinate, its rate of change (velocity or current). */
export interface State {
	t: number;
	x: number;
	v: number;
}

/** ω0 of a spring pendulum, 1/s. */
export const omegaSpring = (k: number, m: number) => Math.sqrt(k / m);
/** ω0 of a mathematical (string) pendulum at small angles, 1/s. */
export const omegaString = (l: number, g: number) => Math.sqrt(g / l);
/** ω0 of an LC circuit, 1/s. */
export const omegaLC = (L: number, C: number) => 1 / Math.sqrt(L * C);
/** Period from the angular frequency, s. */
export const periodOf = (w: number) => TAU / w;
/** Angular frequency from the period, 1/s. */
export const omegaOf = (T: number) => TAU / T;

/** Free harmonic motion x = A cos(ωt + φ0): coordinate, velocity and acceleration at time t. */
export const harmonic = (A: number, w: number, phi0: number, t: number) => {
	const ph = w * t + phi0;
	return { phase: ph, x: A * Math.cos(ph), v: -A * w * Math.sin(ph), a: -A * w * w * Math.cos(ph) };
};

/** Amplitude and initial phase of free motion from x(0) = x0, υ(0) = v0. */
export const fromInitial = (x0: number, v0: number, w: number) => ({
	A: Math.hypot(x0, v0 / w),
	phi0: Math.atan2(-v0 / w, x0),
});

/**
 * Energies of a spring pendulum (J): Ep = kx²/2, Ek = mυ²/2, E = Ep + Ek. For a circuit pass k = 1/C, m = L,
 * x = q, v = i: the capacitor's energy q²/(2C) and the coil's Li²/2.
 */
export const energies = (k: number, m: number, x: number, v: number) => {
	const ep = (k * x * x) / 2;
	const ek = (m * v * v) / 2;
	return { ep, ek, e: ep + ek };
};

/** Acceleration x'' of the oscillator at (t, x, v). */
export const accel = (o: Osc, t: number, x: number, v: number) =>
	-o.w0 * o.w0 * x - 2 * (o.beta ?? 0) * v + (o.f0 ?? 0) * Math.cos((o.W ?? 0) * t);

/**
 * Advance the state by dt with Runge–Kutta substeps no longer than h (default: a fiftieth of the shortest period
 * involved, accurate to far below a pixel for the models). Returns a new state.
 */
export const advance = (o: Osc, s: State, dt: number, h?: number): State => {
	const wmax = Math.max(o.w0, o.W ?? 0, 1e-9);
	const hmax = h ?? TAU / wmax / 50;
	const n = Math.max(1, Math.ceil(Math.abs(dt) / hmax));
	const step = dt / n;
	let { t, x, v } = s;
	const acc = (tt: number, xx: number, vv: number) => accel(o, tt, xx, vv);
	for (let i = 0; i < n; i++) {
		[x, v] = rk4t(t, x, v, step, acc);
		t += step;
	}
	return { t, x, v };
};

/** Angular frequency of damped oscillations ω1 = √(ω0² − β²), 1/s; NaN when β ≥ ω0 (no oscillations). */
export const omegaDamped = (w0: number, beta: number) => (beta < w0 ? Math.sqrt(w0 * w0 - beta * beta) : NaN);

/** Envelope of damped oscillations A·e^(−βt). */
export const envelope = (A: number, beta: number, t: number) => A * Math.exp(-beta * t);

/** Damped motion released from rest at x = A (t = 0), closed form for β < ω0: coordinate and velocity. */
export const dampedFromRest = (A: number, w0: number, beta: number, t: number) => {
	const w1 = omegaDamped(w0, beta);
	const e = Math.exp(-beta * t);
	const c = Math.cos(w1 * t);
	const s = Math.sin(w1 * t);
	return { x: A * e * (c + (beta / w1) * s), v: -A * e * ((w0 * w0) / w1) * s };
};

/** Time for the amplitude to fall e times (s), and the number of periods in it. */
export const decayTime = (beta: number) => 1 / beta;

/** Steady amplitude of forced oscillations X(Ω), x-units. */
export const steadyAmp = (o: Osc, W = o.W ?? 0) => {
	const b = o.beta ?? 0;
	const d = o.w0 * o.w0 - W * W;
	return (o.f0 ?? 0) / Math.sqrt(d * d + 4 * b * b * W * W);
};

/** Phase lag δ of steady forced oscillations behind the force, rad, from 0 (slow) through π/2 (Ω = ω0) to π. */
export const steadyLag = (o: Osc, W = o.W ?? 0) => Math.atan2(2 * (o.beta ?? 0) * W, o.w0 * o.w0 - W * W);

/** Steady forced motion x = X·cos(Ωt − δ) and its velocity at time t. */
export const steady = (o: Osc, t: number) => {
	const W = o.W ?? 0;
	const X = steadyAmp(o, W);
	const ph = W * t - steadyLag(o, W);
	return { x: X * Math.cos(ph), v: -X * W * Math.sin(ph) };
};

/** Driving frequency of the amplitude maximum, √(ω0² − 2β²) (0 when the curve has no peak), 1/s. */
export const resonanceOmega = (w0: number, beta: number) => Math.sqrt(Math.max(0, w0 * w0 - 2 * beta * beta));

/** Resonance curve X(Ω) sampled at n + 1 points from W1 to W2: [[Ω, X], …]. */
export const resonanceCurve = (o: Osc, W1: number, W2: number, n = 200): [number, number][] => {
	const out: [number, number][] = [];
	for (let i = 0; i <= n; i++) {
		const W = W1 + ((W2 - W1) * i) / n;
		out.push([W, steadyAmp(o, W)]);
	}
	return out;
};

/** Exact (any angle) mathematical pendulum: angular acceleration θ'' = −(g/l)·sin θ − 2β·θ'. */
export const pendulumAccel = (g: number, l: number, beta = 0) => (_t: number, th: number, w: number) =>
	-(g / l) * Math.sin(th) - 2 * beta * w;
