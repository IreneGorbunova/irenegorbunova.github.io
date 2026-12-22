/**
 * Physics of «Линзы. Оптические приборы» (grade 11): pure functions, no DOM. Lengths in cm unless a name says otherwise,
 * x along the principal axis with the light (left to right), y up, slopes instead of angles (small-angle optics of a thin
 * lens is exact in slopes). F > 0 converging, F < 0 diverging. The image formula itself is `lensImage` of ch/linzy/optics.ts.
 *
 * Numbers: glass 1,5, water 1,33, air 1; best viewing distance 25 cm; the Moon 3475 km across at 384 400 km.
 */
import { lensImage, type P } from '../linzy/optics';

export const N = { air: 1, water: 1.33, glass: 1.5 };
/** Best viewing distance, cm. */
export const D0 = 25;
export const DEG = Math.PI / 180;
export const deg = (slope: number) => Math.atan(slope) / DEG;

// ---------------------------------------------------------------- a thin lens and any ray
/** Slope of a ray behind a thin lens: slope before − y/F, y the height at the lens. */
export const bend = (slope: number, y: number, F: number) => slope - y / F;
/** Secondary focus of rays with this slope: on the line through O parallel to them, in the focal plane x = F (sign of F). */
export const secondaryFocus = (slope: number, F: number): P => [F, slope * F];

// ---------------------------------------------------------------- a lens with two spherical surfaces
/** Signed radius: R > 0 convex, R < 0 concave, Infinity flat. */
export const curvature = (R: number) => (Number.isFinite(R) ? 1 / R : 0);
/** D = (nl/ns − 1)(1/R₁ + 1/R₂), dioptres, the radii in cm. */
export const lensPower = (nl: number, ns: number, R1: number, R2: number) => 100 * (nl / ns - 1) * (curvature(R1) + curvature(R2));
/** Sagitta: how far a surface has receded from its vertex toward the inside of the lens at the height y (negative: concave). */
export const sag = (R: number, y: number) => (Number.isFinite(R) ? R - Math.sign(R) * Math.sqrt(R * R - y * y) : 0);
/** Thickness on the axis that leaves at least `min` both on the axis and at the rim. */
export const lensThickness = (R1: number, R2: number, half: number, min = 0.3) => Math.max(min, min + sag(R1, half) + sag(R2, half));

export interface Glass {
	nl: number;
	ns: number;
	R1: number;
	R2: number;
	half: number;
	/** thickness on the axis */
	t: number;
}
/** The left (1) or right (2) surface at the height y; the middle of the lens is x = 0. */
export const surfaceX = (g: Glass, side: 1 | 2, y: number) => (side === 1 ? -g.t / 2 + sag(g.R1, y) : g.t / 2 - sag(g.R2, y));
/** Outline of the lens, a closed polygon. */
export const glassOutline = (g: Glass, steps = 24): P[] => {
	const ys = Array.from({ length: steps + 1 }, (_, i) => g.half - (2 * g.half * i) / steps);
	const pts = [...ys.map((y): P => [surfaceX(g, 2, y), y]), ...ys.slice().reverse().map((y): P => [surfaceX(g, 1, y), y])];
	return [...pts, pts[0]];
};
/** Snell's law for unit vectors: d the ray, m the normal against the ray, k = n_before/n_after. No total reflection here. */
const refract = (d: P, m: P, k: number): P => {
	const c = -(d[0] * m[0] + d[1] * m[1]);
	const q = Math.sqrt(Math.max(0, 1 - k * k * (1 - c * c)));
	return [k * d[0] + (k * c - q) * m[0], k * d[1] + (k * c - q) * m[1]];
};
/** Where a ray meets a surface, and the normal there against the ray. */
const hit = (g: Glass, side: 1 | 2, p: P, d: P): { at: P; m: P } => {
	const R = side === 1 ? g.R1 : g.R2;
	const v = side === 1 ? -g.t / 2 : g.t / 2;
	if (!Number.isFinite(R)) {
		const s = (v - p[0]) / d[0];
		return { at: [v, p[1] + s * d[1]], m: [-1, 0] };
	}
	const cx = side === 1 ? v + R : v - R; // the center of the sphere
	const px = p[0] - cx;
	const b = px * d[0] + p[1] * d[1];
	const c = px * px + p[1] * p[1] - R * R;
	const root = Math.sqrt(b * b - c);
	// the crossing nearer to the vertex of the surface
	const s = [-b - root, -b + root].sort((i, j) => Math.abs(p[0] + i * d[0] - v) - Math.abs(p[0] + j * d[0] - v))[0];
	const at: P = [p[0] + s * d[0], p[1] + s * d[1]];
	const m: P = [(at[0] - cx) / Math.abs(R), at[1] / Math.abs(R)];
	return { at, m: m[0] * d[0] + m[1] * d[1] > 0 ? [-m[0], -m[1]] : m };
};
/** Exact path of a ray that comes parallel to the axis at the height y: both points of refraction and the slope behind. */
export const traceGlass = (g: Glass, y: number): { a: P; b: P; slope: number } => {
	const one = hit(g, 1, [-1e3, y], [1, 0]);
	const inside = refract([1, 0], one.m, g.ns / g.nl);
	const two = hit(g, 2, one.at, inside);
	const out = refract(inside, two.m, g.nl / g.ns);
	return { a: one.at, b: two.at, slope: out[1] / out[0] };
};

// ---------------------------------------------------------------- the optical bench
/** Diameter of the circle of confusion on a screen at s behind the lens (diameter A), the object at d. */
export const blur = (A: number, d: number, F: number, s: number) => {
	const { f, finite } = lensImage(d, F);
	return finite ? (A * Math.abs(s - f)) / Math.abs(f) : A;
};

// ---------------------------------------------------------------- two lenses, powers in dioptres
export interface PairOut {
	/** height at the second lens and slope behind it, per unit of height at the first lens (incoming rays parallel to the axis) */
	y2: number;
	s1: number;
	s2: number;
	/** where the light meets behind the second lens, cm; negative: the extensions meet before it; Infinity: a parallel beam */
	at: number;
}
export const lensPair = (D1: number, D2: number, l: number): PairOut => {
	const s1 = -D1 / 100;
	const y2 = 1 + s1 * l;
	const s2 = s1 - (y2 * D2) / 100;
	return { y2, s1, s2, at: Math.abs(s2) < 1e-9 ? Infinity : -y2 / s2 };
};

// ---------------------------------------------------------------- instruments
/** Tangents of the angle of view of a detail h: from 25 cm, and in the focal plane of a magnifier. */
export const tanBare = (h: number) => h / D0;
export const tanMagnifier = (h: number, F: number) => h / F;

/** A microscope with the optical tube length `delta` (all in mm). */
export const microscope = (F1: number, F2: number, delta = 160) => {
	const g1 = delta / F1;
	const g2 = (D0 * 10) / F2;
	return { d: F1 + (F1 * F1) / delta, g1, g2, g: g1 * g2, field: 18 / g1 / (g2 / 10) };
};

/** Tangent of the angular diameter of the Moon at its mean distance: 3475 km / 384 400 km (31′). */
export const TAN_MOON = 3475 / 384400;
/** A telescope: F₁ and |F₂| in mm, `sign` 1 Kepler, −1 Galileo. */
export const telescope = (F1: number, F2: number, sign: 1 | -1) => ({ g: F1 / F2, moon: deg((F1 / F2) * TAN_MOON), length: F1 + sign * F2 });

/** A ray of the parallel beam through both lenses of a tube: heights at the lenses and slopes between and behind. */
export const tubeRay = (F1: number, F2: number, s0: number, y1: number) => {
	const s1 = bend(s0, y1, F1);
	const y2 = y1 + s1 * (F1 + F2);
	return { y1, s1, y2, s2: bend(s1, y2, F2) };
};

// ---------------------------------------------------------------- Newton's telescope
/** Point of a parabolic mirror with the vertex at x = 0 opening toward −x, focal length F: x = −y²/4F. Its focus is (−F, 0). */
export const paraboloid = (F: number, y: number): P => [-(y * y) / (4 * F), y];
/**
 * Where a ray from the mirror's point p toward the focus (−F, 0) meets the flat mirror, the plane x + a = −y through (−a, 0). Its
 * normal (1; 1)/√2 turns the light that goes toward −x to +y; the focus moves to (−a, F − a).
 */
export const diagonal = (F: number, a: number, p: P): P => {
	const [dx, dy] = [-F - p[0], -p[1]];
	const s = (-p[1] - p[0] - a) / (dx + dy);
	return [p[0] + s * dx, p[1] + s * dy];
};

// ---------------------------------------------------------------- a flat-convex lens that makes the light of a lamp parallel
/**
 * Section of a lens whose flat side faces a lamp in its focus at the distance L, made so that every ray leaves parallel to the
 * axis. A ray at the angle a in the glass must meet a surface inclined by β, tg β = n·sin a/(n·cos a − 1). `rings` radii at
 * which the glass is cut back to the thickness `base` give the Fresnel lens: the same surface without the glass behind it.
 * The points go from the axis to the rim: height, thickness of the glass there, height at the flat side.
 */
export const collimator = (L: number, half: number, rings: number[], base: number, n = N.glass, step = 0.005) => {
	const inside = (y0: number) => Math.asin(Math.sin(Math.atan(y0 / L)) / n);
	// each ring is integrated from its outer edge inward: there the glass has the thickness `base`
	const cuts = [0, ...rings, half];
	const out: { y: number; x: number; y0: number; ring: number }[] = [];
	for (let r = 0; r < cuts.length - 1; r++) {
		const part: typeof out = [];
		let x = base;
		for (let y = cuts[r + 1]; y >= cuts[r] - 1e-9; y -= step) {
			let y0 = y;
			for (let i = 0; i < 6; i++) y0 = y - x * Math.tan(inside(y0));
			part.push({ y, x, y0, ring: r });
			const a = inside(y0);
			x += (step * n * Math.sin(a)) / (n * Math.cos(a) - 1);
		}
		out.push(...part.reverse());
	}
	return out;
};

// ---------------------------------------------------------------- the glass of water
/**
 * A card behind a cylinder of water (radius R, the wall ignored) at the distance d from its axis, the eye at L before it.
 * The focal length from the axis F = nR/(2(n − 1)); the width of a thing on the card as the eye sees it, compared with the same
 * thing without the glass: m = −(f/d)(L + d)/(L − f). Negative: right and left change places. Heights do not change.
 */
export const WATER_GLASS = { R: 3.5, L: 60 };
export const glassWidth = (d: number, { R, L } = WATER_GLASS) => {
	const F = (N.water * R) / (2 * (N.water - 1));
	const f = (d * F) / (d - F);
	return ((-f / d) * (L + d)) / (L - f);
};

// ---------------------------------------------------------------- the view through a door viewer
/** Equidistant fisheye: equal angles from the center of the view become equal lengths. Returns the view in units of `max` (rad). */
export const fisheye = (x: number, y: number, z: number, max: number): P => {
	const r = Math.hypot(x, y);
	const k = r < 1e-9 ? 0 : Math.atan2(r, z) / max / r;
	return [x * k, y * k];
};
