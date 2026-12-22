/**
 * Physics of «Отражение и преломление света» (grade 11): pure functions, no DOM. Angles in degrees, y points down.
 *   refraction   n₁ sin α = n₂ sin γ;  critical angle  sin α₀ = n₂/n₁;  share of reflected light: Fresnel (orp.ts).
 *   Huygens      a point at the distance s along the boundary is reached when the front has gone u = s·sin α in the
 *                first medium; its secondary wave has then the radius ρ(u − s·sin α), ρ = υ₂/υ₁ (1 for a reflection);
 *                the new front is the tangent to the secondary waves, so its angle is measured on the tangent.
 *   plate        x = d·sin(α − γ)/cos γ;   prism  γ₁ + α₂ = θ,  δ = α₁ + γ₂ − θ.
 *   Fizeau 1849  L = 8633 м, N = 720: during t = 2L/c the wheel moves by φ = 2LNν/c of its period (a tooth and a gap,
 *                equally wide); the time average of the light that comes back through the gaps is |1 − 2·frac φ|.
 *   light guide  a ray traced from wall to wall; at every hit the share R of Fresnel stays in the core.
 * Indices: water 1,33, glass 1,5, flint 1,7, diamond 2,42, ice 1,31; fiber core 1,49 (PMMA), its cladding 1,40.
 */
import { RAD, add, dot, fresnelR, lineX, mul, pt, sub, type P } from '../otrazhenie-i-prelomlenie/orp';

export { fresnelR };

export const N_WATER = 1.33;
export const N_GLASS = 1.5;
export const N_FLINT = 1.7;
export const N_DIAMOND = 2.42;
export const N_ICE = 1.31;
const sin = (a: number) => Math.sin(a * RAD);
const cos = (a: number) => Math.cos(a * RAD);
const asin = (x: number) => Math.asin(x) / RAD;

// ------------------------------------------------------------------------------------------------ refraction
/** The angle of refraction, or null when all light is reflected. */
export const refraction = (n1: number, n2: number, a: number): number | null => {
	const s = (n1 / n2) * sin(a);
	return s > 1 ? null : asin(s);
};
/** The critical angle for light in n1, or null when the second medium is not the less dense one. */
export const critical = (n1: number, n2: number): number | null => (n2 < n1 ? asin(n2 / n1) : null);
/** Direction d (a unit vector) after a boundary whose unit normal N points along the travel; null for total reflection. */
export const refractDir = (d: P, N: P, n1: number, n2: number): P | null => {
	const c = dot(d, N);
	const k = n1 / n2;
	const s2 = k * k * (1 - c * c);
	return s2 > 1 ? null : add(mul(d, k), mul(N, Math.sqrt(1 - s2) - k * c));
};

// ------------------------------------------------------------------------------------------------ Huygens
/** The angle at C between the boundary and the line from C that touches the circle of radius r around a point `dist` away. */
export const tangentAngle = (r: number, dist: number) => asin(Math.min(1, r / dist));
/** Radius of the secondary wave of the point at s when the front has gone u beyond the first point (0: not reached yet). */
export const secondary = (s: number, u: number, a: number, rho: number) => Math.max(0, rho * (u - s * sin(a)));
export type Side = 'back' | 'on'; // the new wave goes back (a mirror) or on (into the second medium)
/**
 * The front of a beam that falls between A = (0; 0) and C = (w; 0), when it has gone u beyond A: its part that still
 * moves in the first medium and the part of the new front, tangent to the secondary waves (each null when there is none).
 */
export const front = (u: number, a: number, w: number, rho: number, side: Side) => {
	const di = pt(sin(a), cos(a));
	const full = w * sin(a); // the front has reached C
	const s = u <= 0 ? 0 : u >= full ? w : u / sin(a); // the point of the boundary it has just reached
	const along = (x: number): P => add(pt(x, 0), mul(di, u - x * sin(a))); // where the ray to x has its front
	const inc: [P, P] | null = u < full ? [u <= 0 ? along(0) : pt(s, 0), along(w)] : null;
	// at α = 0 all points are reached at once and the tangent is parallel to the boundary
	const g = full > 1e-9 ? tangentAngle(rho * full, w) : 0;
	const dn = pt(sin(g), side === 'on' ? cos(g) : -cos(g));
	const out: [P, P] | null = u > 0 ? [mul(dn, secondary(0, u, a, rho)), add(pt(s, 0), mul(dn, u > full ? rho * (u - full) : 0))] : null;
	return { inc, out, di, dn, angle: g, full };
};

// ------------------------------------------------------------------------------------------------ plate and prism
/** A ray through a plate (index n in air), thickness d: the angle inside, the exit angle and the shift x. */
export const plate = (a: number, d: number, n: number) => {
	const g = refraction(1, n, a)!;
	return { g, out: refraction(n, 1, g)!, x: (d * sin(a - g)) / cos(g), inside: (d * sin(g)) / cos(g) };
};
/** The angles in a prism (index n in n0) with the refracting angle th; g2 and delta are null for total reflection. */
export const prism = (a1: number, th: number, n: number, n0 = 1) => {
	const g1 = refraction(n0, n, a1)!;
	const a2 = th - g1;
	const g2 = refraction(n, n0, a2);
	return { g1, a2, g2, delta: g2 === null ? null : a1 + g2 - th };
};
/**
 * The path in the picture plane: the apex T on top, the axis vertical, the faces of length `face`. The ray comes from the
 * left and enters at `at` of the face from the apex, nearer to it when it would else miss the second face.
 */
export const prismPath = (a1: number, th: number, n: number, T: P, face: number, at: number, n0 = 1) => {
	const p = prism(a1, th, n, n0);
	const f1 = pt(-sin(th / 2), cos(th / 2)); // down along the left face
	const f2 = pt(sin(th / 2), cos(th / 2));
	const N1 = pt(cos(th / 2), sin(th / 2)); // into the prism
	const N2 = pt(cos(th / 2), -sin(th / 2)); // out of it
	const k = cos(p.g1) / cos(p.a2); // way along the second face for a unit of the first one
	const a = Math.min(at, 0.9 / k) * face;
	const A = add(T, mul(f1, a));
	const B = add(T, mul(f2, a * k));
	const turn = (N: P, deg: number) => pt(N.x * cos(deg) - N.y * sin(deg), N.x * sin(deg) + N.y * cos(deg));
	const din = turn(N1, -a1); // from below to the left
	const dmid = refractDir(din, N1, n0, n)!;
	const dout = refractDir(dmid, N2, n, n0);
	const dback = sub(dmid, mul(N2, 2 * dot(dmid, N2)));
	return { ...p, A, B, N1, N2, din, dmid, dout, dback, L: add(T, mul(f1, face)), R: add(T, mul(f2, face)), X: dout && lineX(A, din, B, dout) };
};

// ------------------------------------------------------------------------------------------------ Fizeau
export const C = 299792458; // м/с
export const FIZEAU = { L: 8633, N: 720 };
export const SLOW = 50000; // the model runs so many times slower
/** Time of the light to the mirror and back, с. */
export const T_BACK = (2 * FIZEAU.L) / C;
/** Brightness seen by the eye (1 = the wheel at rest with a gap in the beam) at nu turns a second. */
export const eyeLight = (nu: number) => {
	const f = T_BACK * FIZEAU.N * nu;
	return Math.abs(1 - 2 * (f - Math.floor(f)));
};
/** The speed of light from the frequency of the first disappearance. */
export const cFromWheel = (nu: number) => 4 * FIZEAU.L * FIZEAU.N * nu;

// ------------------------------------------------------------------------------------------------ light guide
export const N_CORE = 1.49;
export const N_CLAD = 1.4;
/** The guide in units of its thickness: straight (length `a`), or `a`, a bend by 90° of middle radius `R` downward, `b`. */
export interface Guide {
	a: number;
	R?: number;
	b?: number;
}
export interface Hit {
	p: P;
	N: P; // unit normal out of the core
	alpha: number;
	din: P;
	dback: P;
	dout: P | null;
	before: number; // share of the light before and after the hit
	after: number;
}
const DARK = 0.01; // the ray is followed down to this share
/** A ray that enters the middle of the left end at `enter` degrees to the axis (from above), traced to the other end. */
export const guideRay = (enter: number, n2: number, g: Guide) => {
	const r = refraction(1, N_CORE, enter)!;
	let p = pt(0, 0);
	let d = pt(cos(r), sin(r));
	let share = 1;
	let zone = 0;
	const hits: Hit[] = [];
	const path: { p: P; share: number }[] = [{ p, share }]; // the share on the way to the next point
	const { a, R = 0, b = 0 } = g;
	const O = pt(a, R);
	for (let i = 0; i < 4000 && share >= DARK; i++) {
		// the nearest of the walls and of the border to the next zone
		let t = Infinity;
		let N: P | null = null;
		const plane = (at: P, n: P, wall: boolean) => {
			const c = dot(d, n);
			if (c < 1e-12) return;
			const q = dot(sub(at, p), n) / c;
			if (q > 1e-9 && q < t) [t, N] = [q, wall ? n : null];
		};
		if (zone === 1) {
			const v = sub(p, O);
			const m = dot(v, d);
			for (const [rad, s] of [[R + 0.5, 1], [R - 0.5, -1]]) {
				const q2 = m * m - dot(v, v) + rad * rad;
				if (q2 < 0) continue;
				const q = -m + s * Math.sqrt(q2);
				if (q > 1e-9 && q < t) [t, N] = [q, mul(add(v, mul(d, q)), s / rad)];
			}
			plane(O, pt(0, 1), false);
		} else {
			const e = zone ? pt(0, 1) : pt(1, 0); // along the axis
			const c = zone ? pt(a + R, R) : pt(0, 0);
			const n = pt(e.y, e.x);
			plane(add(c, mul(n, 0.5)), n, true);
			plane(sub(c, mul(n, 0.5)), mul(n, -1), true);
			plane(add(c, mul(e, zone ? b : a)), e, false);
		}
		p = add(p, mul(d, t));
		if (N) {
			const n: P = N;
			const alpha = Math.acos(Math.min(1, dot(d, n))) / RAD;
			const dback = sub(d, mul(n, 2 * dot(d, n)));
			const after = share * fresnelR(N_CORE, n2, alpha);
			hits.push({ p, N: n, alpha, din: d, dback, dout: refractDir(d, n, N_CORE, n2), before: share, after });
			d = dback;
			share = after;
			path.push({ p, share });
		} else {
			if (zone === 2 || !R) {
				path.push({ p, share });
				return { hits, path, share, end: p };
			}
			zone++;
		}
	}
	return { hits, path, share: 0, end: null };
};

// ------------------------------------------------------------------------------------------------ under water
/** The angle from the vertical at which a diver sees a thing that stands at z degrees from the vertical in the air. */
export const seenFromWater = (z: number) => asin(sin(z) / 1.333);
/** Share of the light that passes from the air into the water at z. */
export const intoWater = (z: number) => 1 - fresnelR(1, 1.333, z);

// ------------------------------------------------------------------------------------------------ refractometer
/** Refractive index of a sugar solution, % of mass (the ICUMSA table at 20 °C, 589 нм). */
const SUGAR: [number, number][] = [[0, 1.333], [10, 1.3478], [20, 1.3638], [30, 1.3811]];
export const sugarIndex = (s: number) => {
	const i = Math.min(SUGAR.length - 2, Math.floor(s / 10));
	const [[s0, n0], [s1, n1]] = [SUGAR[i], SUGAR[i + 1]];
	return n0 + ((n1 - n0) * (s - s0)) / (s1 - s0);
};
