/**
 * The travelling wave of the grade-11 chapters «Механические волны» and «Электромагнитные волны»: one implementation of
 * each rule. Pure functions, no DOM, SI units inside (a caller may use any consistent units).
 *
 * The harmonic wave has its source O at x = 0, where the oscillation is A·cos ωt:
 *   y(x, t) = A·cos ω(t − x/υ) = A·cos 2π(t/T − x/λ)   (dir = 1, the wave runs toward +x);
 *   y(x, t) = A·cos ω(t + x/υ)                           (dir = −1, toward −x).
 * It is the steady wave that has long filled the medium. For E and B of a plane electromagnetic wave use the same
 * function with A = E_m or B_m and υ = c. The grade-9 chapter has another wave (ch/volny-dlina-volny/vdv.ts: a sine that
 * starts at t = 0 at rest); the two are not mixed.
 */
export const TAU = 2 * Math.PI;

/** A harmonic wave: amplitude, period (s), speed (m/s) and the direction along x (1 by default). */
export interface Wave {
	A: number;
	T: number;
	v: number;
	dir?: 1 | -1;
}

/** Wavelength λ = υT. */
export const wavelength = (v: number, T: number) => v * T;
/** Delay τ = x/υ of a point at the distance x from the source. */
export const delay = (x: number, v: number) => x / v;

/** Phase φ = ω(t ∓ x/υ) of the point x at the moment t, rad (not reduced to one turn). */
export const phaseAt = (w: Wave, x: number, t: number) => (TAU * (t - (w.dir ?? 1) * delay(x, w.v))) / w.T;
/** Displacement (or field) y(x, t) = A·cos φ. */
export const displacement = (w: Wave, x: number, t: number) => w.A * Math.cos(phaseAt(w, x, t));
/** Velocity of the particle at x: υ_y = −ωA·sin φ (positive: it moves toward +y). */
export const particleVelocity = (w: Wave, x: number, t: number) => (-TAU / w.T) * w.A * Math.sin(phaseAt(w, x, t));

/**
 * Points of [x1, x2] where the phase is `shift` + 2πn at the moment t, in increasing x: the crests for shift = 0 (y = A),
 * the troughs for shift = π. A crest runs with the speed υ along `dir`.
 */
export const samePhasePoints = (w: Wave, t: number, x1: number, x2: number, shift = 0) => {
	const lam = wavelength(w.v, w.T);
	const dir = w.dir ?? 1;
	// φ = shift + 2πn at x = dir·λ·(t/T − shift/2π − n)
	const x0 = dir * lam * (t / w.T - shift / TAU);
	const out: number[] = [];
	const eps = 1e-9 * lam;
	for (let n = Math.ceil((x1 - x0 - eps) / lam); x0 + n * lam <= x2 + eps; n++) out.push(x0 + n * lam);
	return out;
};
/** Positions of the crests between x1 and x2 at the moment t. */
export const crests = (w: Wave, t: number, x1: number, x2: number) => samePhasePoints(w, t, x1, x2, 0);

/** Distance run by the front (and by any crest) of a wave that left the source at the moment t0; 0 before it. */
export const frontAt = (v: number, t: number, t0 = 0) => Math.max(0, v * (t - t0));
/**
 * Distances from the source of the wave surfaces that left it at 0, T, 2T, … (the first is the front), at the moment t,
 * the farthest first. They stand one wavelength apart.
 */
export const surfaces = (v: number, T: number, t: number) => {
	const out: number[] = [];
	for (let n = 0; n * T <= t; n++) out.push(frontAt(v, t, n * T));
	return out;
};

/** Phase difference of two points Δx apart along the direction of the wave: Δφ = 2πΔx/λ, rad (total, not reduced). */
export const phaseDifference = (dx: number, lambda: number) => (TAU * dx) / lambda;

/** Amplitude of a spherical wave at the distance r when it is A1 at r1: A = A1·r1/r (because I ~ A² and I ~ 1/r²). */
export const sphericalAmplitude = (A1: number, r1: number, r: number) => (A1 * r1) / r;
/** Intensity of a point source of power P at the distance r: I = P/(4πr²), W/m². */
export const intensity = (P: number, r: number) => P / (4 * Math.PI * r * r);

/** Threshold of hearing I₀ = 10⁻¹² W/m². */
export const I0 = 1e-12;
/** Level of a sound of intensity I: L = 10·lg(I/I₀), dB. */
export const soundLevel = (I: number) => 10 * Math.log10(I / I0);

/**
 * Doppler effect for a source moving along a straight line with the speed u < υ and observers at rest.
 * `cosTheta`: the angle between the velocity of the source and the direction to the observer at the moment when the sound
 * was emitted (1 ahead of the source, −1 behind it): ν = ν₀·υ/(υ − u·cos θ).
 */
export const dopplerFrequency = (nu0: number, v: number, u: number, cosTheta: number) => (nu0 * v) / (v - u * cosTheta);
/** Wavelengths ahead of and behind the moving source, λ₁ = (υ − u)T and λ₂ = (υ + u)T, and the frequencies there. */
export const doppler = (nu0: number, v: number, u: number) => ({
	ahead: { lambda: (v - u) / nu0, nu: dopplerFrequency(nu0, v, u, 1) },
	behind: { lambda: (v + u) / nu0, nu: dopplerFrequency(nu0, v, u, -1) },
});

/** A source on the line y = 0 that is at x = x0 at t = 0 and has the constant velocity u (< υ) along x. */
export interface MovingSource {
	x0: number;
	u: number;
}
/**
 * The moment when the sound that reaches the point (x, d) at the moment t left the source: the root te ≤ t of
 * υ²(t − te)² = (x − x0 − u·te)² + d². With s = t − te and X = x − x0 − u·t it is (υ² − u²)s² − 2uX·s − (X² + d²) = 0.
 */
export const emissionTime = (src: MovingSource, v: number, x: number, d: number, t: number) => {
	const X = x - src.x0 - src.u * t;
	const a = v * v - src.u * src.u;
	const b = src.u * X;
	return t - (b + Math.sqrt(b * b + a * (X * X + d * d))) / a;
};
/** Frequency received at the point (x, d) at the moment t from such a source of frequency ν₀. */
export const receivedFrequency = (src: MovingSource, nu0: number, v: number, x: number, d: number, t: number) => {
	const te = emissionTime(src, v, x, d, t);
	const dx = x - src.x0 - src.u * te;
	return dopplerFrequency(nu0, v, src.u, dx / Math.hypot(dx, d));
};
