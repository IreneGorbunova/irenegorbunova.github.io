/**
 * The «волновая машина» of WaveMachineLab.astro: a row of equal balls on vertical guides joined by springs, integrated
 * from Newton's second law. Pure, no DOM, SI units.
 *
 *   m·y″ₙ = k·(yₙ₊₁ + yₙ₋₁ − 2yₙ)
 *
 * k is the sideways force of a link per meter of the difference of heights of its two balls. A real spring gives a force
 * proportional to this difference only when it is stretched far beyond its own length (then its tension is k·length and
 * the sideways part is k·Δy), so the springs of the model are strongly stretched and the caption says so.
 *
 * Ball 0 is moved by the lever. 41 balls are seen (2 м); 80 more, hidden, carry a friction that grows smoothly, so
 * nothing returns from the end. Step 1 мс, semi-implicit Euler (2√(k/m)·dt ≤ 0,08, stable, error of the delay < 0,1 %).
 * For long waves the speed is υ = a·√(k/m): 1,00 м/с for 40 Н/м and 100 г; 2,00 for 160 and 100; 0,50 for 40 and 400;
 * 1,00 for 160 and 400. The shortest wave of the model is 0,5 м, ten links; there the chain is slower by about 1–2 %.
 */
import { TAU } from './wave';

/** Distance between neighboring balls, м. */
export const SPACING = 0.05;
/** Balls seen, and all balls of the row. */
export const SEEN = 41;
const ALL = SEEN + 80;
const DT = 0.001;

export type Drive = 'pulse' | 'steady';
export interface ChainParams {
	k: number; // Н/м
	m: number; // кг
	nu: number; // Гц
	A: number; // м
	drive: Drive;
}

const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** Height of the lever's end at the moment t: one hump A/2·(1 − cos ωt), or A·sin ωt that grows during the first period. */
export const leverHeight = (p: ChainParams, t: number) => {
	const w = TAU * p.nu;
	if (p.drive === 'pulse') return t * p.nu >= 1 ? 0 : (p.A / 2) * (1 - Math.cos(w * t));
	return p.A * smooth(t * p.nu) * Math.sin(w * t);
};
/** The moment of the lever's top at which the stopwatch starts: the top of the hump, or the first top of full height. */
export const leverTopTime = (p: ChainParams) => (p.drive === 'pulse' ? 0.5 : 1.25) / p.nu;

/** The row at rest and its motion; `advance` moves it by dt, `force` is the sum of the two springs on ball n, Н. */
export const newChain = (p: ChainParams) => {
	const y = new Float64Array(ALL);
	const v = new Float64Array(ALL);
	const w0 = Math.sqrt(p.k / p.m);
	const friction = Float64Array.from({ length: ALL }, (_, n) => (n < SEEN ? 0 : 0.4 * w0 * ((n - SEEN + 1) / 80) ** 2));
	let t = 0;
	const force = (n: number) => p.k * ((n + 1 < ALL ? y[n + 1] : 0) + y[n - 1] - 2 * y[n]);
	const step = (dt: number) => {
		for (let n = 1; n < ALL; n++) v[n] += (force(n) / p.m - friction[n] * v[n]) * dt;
		for (let n = 1; n < ALL; n++) y[n] += v[n] * dt;
		t += dt;
		y[0] = leverHeight(p, t);
	};
	return {
		y,
		force,
		get t() {
			return t;
		},
		/** Advances by dt in steps of 1 мс, calling `each` after every step. */
		advance(dt: number, each?: () => void) {
			const n = Math.round(dt / DT);
			for (let i = 0; i < n; i++) {
				step(DT);
				each?.();
			}
		},
	};
};
export type Chain = ReturnType<typeof newChain>;

/** Position (in balls, with the fraction) of the top of the parabola through ball n and its neighbors. */
const vertex = (y: Float64Array, n: number) => {
	const d = y[n - 1] - 2 * y[n] + y[n + 1];
	return d < 0 ? n + (0.5 * (y[n - 1] - y[n + 1])) / d : n;
};
/** The crests seen now, in meters from the lever: local maxima higher than `min`. */
export const crestsOf = (y: Float64Array, min: number) => {
	const out: number[] = [];
	for (let n = 1; n < SEEN - 1; n++) if (y[n] > min && y[n] >= y[n - 1] && y[n] > y[n + 1]) out.push(vertex(y, n) * SPACING);
	return out;
};

/**
 * The measurements of the model, all taken from the running chain: the stopwatch follows the crest that left the lever
 * at its top until the crest reaches ball `mark`; then the ball's own maxima and minima give its amplitude and frequency.
 */
export const newMeter = (p: ChainParams, mark: number) => {
	const start = leverTopTime(p);
	let at: number | null = null; // the followed crest, in balls
	let tau: number | null = null;
	let prev = [0, 0];
	const tops: number[] = [];
	let top = 0;
	let low = 0;
	let nu: number | null = null;
	let amp: number | null = null;
	return {
		get state() {
			return { running: at !== null && tau === null, crest: at === null ? null : at * SPACING, tau, nu, amp };
		},
		/** Seconds on the stopwatch at the moment t. */
		clock: (t: number) => tau ?? Math.max(0, t - start),
		/** Call after every step of the chain. */
		read(c: Chain) {
			const y = c.y;
			if (at === null && c.t >= start) at = 0;
			if (at !== null && tau === null) {
				// the crest moves forward: the highest ball among the next ones
				let n = Math.max(1, Math.round(at));
				while (n < ALL - 2 && y[n + 1] > y[n]) n++;
				if (y[n] >= y[n - 1]) at = Math.max(at, vertex(y, n));
				if (at >= mark) tau = c.t - start;
			}
			const now = y[mark];
			const before = c.t - DT;
			if (prev[1] > prev[0] && prev[1] >= now) {
				top = prev[1];
				if (tau !== null || c.t > start + 0.5 * mark * SPACING) tops.push(before);
				if (tau !== null && tops.length > 1 && p.drive === 'steady') {
					nu = 1 / (tops[tops.length - 1] - tops[tops.length - 2]);
					amp = (top - low) / 2;
				}
				if (p.drive === 'pulse' && amp === null) amp = top;
			}
			if (prev[1] < prev[0] && prev[1] <= now) low = prev[1];
			prev = [prev[1], now];
		},
	};
};
