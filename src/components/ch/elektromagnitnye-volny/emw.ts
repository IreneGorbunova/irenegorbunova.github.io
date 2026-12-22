/**
 * Physics of «Электромагнитные волны» (grade 11): one implementation of each rule used by the chapter's pictures and
 * models. Pure functions, no DOM, SI units unless a comment says otherwise. The travelling wave and the intensity of a
 * point source are in ../mehanicheskie-volny/wave.ts, the frequency of a circuit in ../mehanicheskie-kolebaniya/osc.ts.
 *
 * Axes of every figure: x right, y up, z toward the viewer (right-handed).
 */
import { omegaLC, TAU } from '../mehanicheskie-kolebaniya/osc';

/** The speed of light as the school course rounds it, м/с. */
export const C = 3e8;
const DEG = Math.PI / 180;

/** Wavelength λ = υ/ν, м. */
export const waveLength = (nu: number, v = C) => v / nu;

// ---------------------------------------------------------------- a moving charge and its field lines

/** Motion of a charge along the axis y: place (м) and speed in shares of c, as functions of s = ct (м). */
export interface Motion {
	y: (s: number) => number;
	beta: (s: number) => number;
}
/** Uniform motion: y = y0 + βs. */
export const uniform = (y0: number, beta: number): Motion => ({ y: (s) => y0 + beta * s, beta: () => beta });
/** One smooth shift from `a` to `b` that starts at s0 and lasts `ds`: d(3u² − 2u³), peak speed 1,5·|b − a|/ds. */
export interface Shift {
	s0: number;
	a: number;
	b: number;
}
/** A charge at rest at `y0` that makes the shifts one after another, each `ds` long. */
export const shifted = (y0: number, shifts: Shift[], ds: number): Motion => {
	const last = (s: number) => {
		for (let k = shifts.length - 1; k >= 0; k--) if (s >= shifts[k].s0) return shifts[k];
		return null;
	};
	const part = (h: Shift, s: number) => Math.min(1, (s - h.s0) / ds);
	return {
		y: (s) => {
			const h = last(s);
			if (!h) return y0;
			const u = part(h, s);
			return h.a + (h.b - h.a) * u * u * (3 - 2 * u);
		},
		beta: (s) => {
			const h = last(s);
			if (!h) return 0;
			const u = part(h, s);
			return u >= 1 ? 0 : ((h.b - h.a) * 6 * u * (1 - u)) / ds;
		},
	};
};
/** Harmonic motion y = a·cos(2πs/λ + φ), at rest at its highest point before s0. */
export const oscillating = (a: number, lambda: number, phi = 0, s0 = -Infinity): Motion => {
	const k = TAU / lambda;
	return {
		y: (s) => (s < s0 ? a : a * Math.cos(k * s + phi)),
		beta: (s) => (s < s0 ? 0 : -a * k * Math.sin(k * s + phi)),
	};
};

/**
 * Direction in the picture's frame of a field line that leaves the charge at the angle θ₀ (from the direction +y) in the
 * charge's own frame (aberration): cos θ = (cos θ₀ + β)/(1 + β cos θ₀), sin θ = sin θ₀·√(1 − β²)/(1 + β cos θ₀).
 */
export const aberrated = (theta0: number, beta: number) => {
	const q = 1 + beta * Math.cos(theta0);
	return { cos: (Math.cos(theta0) + beta) / q, sin: (Math.sin(theta0) * Math.sqrt(1 - beta * beta)) / q };
};
/**
 * The point of the field line θ₀ that left the charge the distance R = c(t − t′) ago: r = r_q(t′) + R·n(t′). The locus of
 * these points over R is the exact line of the Liénard–Wiechert field of a charge in rectilinear motion (checked
 * against the field itself, to 0,001°).
 */
export const linePoint = (m: Motion, s: number, R: number, theta0: number) => {
	const n = aberrated(theta0, m.beta(s - R));
	return { x: R * n.sin, y: m.y(s - R) + R * n.cos };
};

/**
 * B_z (toward the viewer > 0) of a positive charge moving along the axis y, at the point (x, y) of the plane of the picture, in units
 * of q/(4πε₀c·м²): the Liénard–Wiechert field, B = n × E/c with all quantities at the retarded moment s′ = s − R,
 *   E = (n − β)(1 − β²)/(κ³R²) + n × ((n − β) × β̇)/(κ³R), κ = 1 − n·β, β̇ = dβ/ds.
 * For β and β̇ along y both parts of n × E lie along z: B_z = −n_x[β(1 − β²)/(κ³R²) + β̇/(κ³R)].
 * The field of the plane is odd in x: opposite signs on the two sides of the line of motion.
 */
export const magneticField = (m: Motion, s: number, x: number, y: number) => {
	// R by Newton's method: g(R) = R − |r − r_q(s − R)| grows, because |β| < 1
	let R = Math.hypot(x, y - m.y(s));
	for (let i = 0; i < 12; i++) {
		const dy = y - m.y(s - R);
		const L = Math.hypot(x, dy);
		const step = (R - L) / (1 - (dy / L) * m.beta(s - R));
		R = Math.max(1e-6, R - step);
		if (Math.abs(step) < 1e-7) break;
	}
	const t = s - R;
	const b = m.beta(t);
	const db = (m.beta(t + 1e-5) - m.beta(t - 1e-5)) / 2e-5;
	const k3 = (1 - ((y - m.y(t)) / R) * b) ** 3;
	return (-(x / R) * ((b * (1 - b * b)) / R + db)) / (k3 * R);
};

// ---------------------------------------------------------------- the pair «changing field → closed lines»

export type Trend = 1 | 0 | -1;
/**
 * Closed lines around a vertical field that points up, seen from above (against y): 1 counterclockwise, −1 clockwise,
 * 0 no lines. `B`: a changing magnetic field makes E by the left screw (curl E = −∂B/∂t); `E`: a changing electric field
 * makes B by the right screw (curl B ~ ∂E/∂t). Counterclockwise from above, the near half (z > 0) runs right (+x).
 */
export const lineSense = (changing: 'B' | 'E', trend: Trend): Trend => ((changing === 'E' ? trend : -trend) || 0) as Trend;

// ---------------------------------------------------------------- directions of E, B and υ

export type Dir = 'up' | 'down' | 'left' | 'right' | 'out' | 'in';
export type Vec3 = [number, number, number];
export const DIRS: Record<Dir, Vec3> = { up: [0, 1, 0], down: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0], out: [0, 0, 1], in: [0, 0, -1] };
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export type WaveVec = 'E' | 'B' | 'v';
/** The third vector of the wave from the two given: υ ∥ E × B, B ∥ υ × E, E ∥ B × υ. */
export const thirdVector = (find: WaveVec, given: Partial<Record<WaveVec, Dir>>): Dir => {
	const [p, q] = ({ v: ['E', 'B'], B: ['v', 'E'], E: ['B', 'v'] } as const)[find];
	const r = cross(DIRS[given[p]!], DIRS[given[q]!]);
	return (Object.keys(DIRS) as Dir[]).find((d) => DIRS[d].every((v, i) => v === r[i]))!;
};

// ---------------------------------------------------------------- a medium

/** Refractive index n = √(εμ). */
export const refractiveIndex = (eps: number, mu = 1) => Math.sqrt(eps * mu);

// ---------------------------------------------------------------- the opening circuit

/** The four marked stages of the opening circuit: Гн and Ф (estimates for the model). */
export const OPEN_STAGES = [
	{ u: 0, L: 1.0e-6, C: 100e-12 },
	{ u: 1 / 3, L: 1.0e-6, C: 10e-12 },
	{ u: 2 / 3, L: 0.5e-6, C: 5.0e-12 },
	{ u: 1, L: 0.5e-6, C: 2.25e-12 },
];
/** L, C, ν = 1/(2π√(LC)) and λ = c/ν of the circuit opened by the share u (0…1): geometric interpolation between the stages. */
export const openCircuit = (u: number) => {
	const k = Math.min(OPEN_STAGES.length - 2, Math.floor(u * (OPEN_STAGES.length - 1) + 1e-9));
	const a = OPEN_STAGES[k];
	const b = OPEN_STAGES[k + 1];
	const w = (u - a.u) / (b.u - a.u);
	const mix = (p: number, q: number) => p * (q / p) ** w;
	const L = mix(a.L, b.L);
	const Cap = mix(a.C, b.C);
	const nu = omegaLC(L, Cap) / TAU;
	return { L, C: Cap, nu, lambda: waveLength(nu) };
};

/**
 * Lines of E of the opening circuit as level lines of ONE function, so that they never cross at any stage:
 *   Ψ = W·sin(ωt − k(σ − h)), W = (1 − w)·S + w·cos(πδ/2h),
 * R₁, R₂ the distances to the upper and the lower end, σ = (R₁ + R₂)/2, δ = (R₁ − R₂)/2, 2h the distance between the ends,
 * k = 2π/λ, w the share of the straight antenna (0…1). The upper end is positive while sin ωt > 0.
 *   S: the flux function of the two charged plates in the plane of the picture (long plates, evenly charged): 1 on the
 *     line between their centers, 0 on its continuation; with λ much larger than the circuit Ψ is their electrostatic field.
 *   w = 1, h = λ/4: the exact field of a thin half-wave antenna with the current I₀ cos kz cos ωt, Ψ = cos(ωt − kσ)·cos kδ up to
 *     a quarter of a period; the current is upward while cos ωt > 0, ρH_φ ∝ cos(ωt − k(σ − h))·cos kδ.
 * While the wire is still bent, the field near it is shifted sideways with the wire (`bow`), so that the lines end on the wire.
 * Between these two ends Ψ is a smooth passage, not a solution of the field equations.
 */
export interface OpenEnds {
	up: { x: number; y: number }; // centers of the upper and the lower plate (or ends of the wire), y down as on the screen
	low: { x: number; y: number };
	tan: { x: number; y: number }; // unit vector along the upper plate; the lower one is its mirror image
	half: number; // half-width of a plate
	bow: number; // px, how far the middle of the wire stands to the left of the line between the ends
	w: number;
}
const PLATE = [-1, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1];
const wrapped = (a: number) => a - TAU * Math.round(a / TAU);
/** W and the path σ − h (px) at a point; `side`: 1 on the right of the line between the plates, −1 on the left. */
export const openField = (g: OpenEnds, x0: number, y: number) => {
	const z = (2 * y - g.up.y - g.low.y) / (g.low.y - g.up.y); // −1…1 between the ends
	const shift = g.w > 0 ? g.bow * Math.min(1, 4 * g.w) * (1 - z * z) * Math.exp(-1.5 * Math.max(0, z * z - 1)) : 0; // smooth at the ends too
	const x = x0 + shift * Math.exp(-(((x0 + shift - g.up.x) / 60) ** 2));
	/** Angle at which the point is seen from a plate, a mean over its charges; it jumps only across the plate itself. */
	const seen = (c: { x: number; y: number }, ty: number) => {
		const mid = Math.atan2(y - c.y, x - c.x);
		if (g.half < 0.5) return mid;
		return mid + PLATE.reduce((sum, k) => sum + wrapped(Math.atan2(y - c.y - ty * g.half * k, x - c.x - g.tan.x * g.half * k) - mid), 0) / PLATE.length;
	};
	const turn = wrapped(seen(g.up, g.tan.y) - seen(g.low, -g.tan.y)) / Math.PI;
	const h = Math.hypot(g.up.x - g.low.x, g.up.y - g.low.y) / 2;
	const r1 = Math.hypot(x - g.up.x, y - g.up.y);
	const r2 = Math.hypot(x - g.low.x, y - g.low.y);
	return { W: (1 - g.w) * Math.abs(turn) + g.w * Math.cos((Math.PI * (r1 - r2)) / (4 * h)), lag: (r1 + r2) / 2 - h, side: turn < 0 ? -1 : 1 };
};

// ---------------------------------------------------------------- the point source of the flux model

export const FLUX = { P0: 0.1, cell: 0.01 }; // Вт; м², one cell 10 × 10 см
/** Power of the source when the frequency is q times the initial one and the amplitude of the charges is the same: P ~ ω⁴. */
export const sourcePower = (q: number) => FLUX.P0 * q ** 4;
/** Area of the cross-section of the ray pyramid that covers one cell at 1 м, м². */
export const pyramidArea = (r: number) => FLUX.cell * r * r;

// ---------------------------------------------------------------- the bench with 3-cm waves

/** Share of the energy that passes the plate at normal incidence, computed for λ = 3 см. */
export const PLATES = { none: 1, foam: 0.99, wood: 0.74, water: 0, metal: 0 } as const;
export type Plate = keyof typeof PLATES;
/** Share of the direct signal that a receiver turned δ degrees away from the axis of the beam gets. */
export const hornFactor = (delta: number) => Math.exp(-((delta / 8) ** 2));
/** Deviation (degrees) of a beam that enters a right-angled prism along the normal of its first face: sin γ = n·sin A. */
export const prismDeviation = (n = 1.5, A = 30) => Math.asin(n * Math.sin(A * DEG)) / DEG - A;
/**
 * Share of the signal behind a grid whose rods make the angle ψ (degrees) with the vertical vector E. The grid lets
 * through the component of E across the rods, E sin ψ; the receiver takes its projection on its own direction: again
 * sin ψ when it stands as the transmitter, cos ψ when it is turned by 90°.
 */
export const gridShare = (psi: number, crossed: boolean, grid = true) => {
	if (!grid) return crossed ? 0 : 1;
	const s = Math.sin(psi * DEG);
	return (s * (crossed ? Math.cos(psi * DEG) : s)) ** 2;
};
