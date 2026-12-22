/**
 * Seismic rays in a spherically layered Earth. The velocities are a simplified IASP91 model (straight lines between the nodes below), cut into shells of 10 km;
 * inside a shell υ = a·r^b through its values at the top and at the bottom, so the speed has no steps but those of the model itself. The law of refraction for
 * a sphere keeps r·sin i / υ = p along a ray. With u = r/υ (which falls with the depth) the part of a ray between two radii of one shell is
 *   Δθ = [arccos(p/u)] / (1 − b),  Δt = [√(u² − p²)] / (1 − b).
 * A ray turns where u = p; at a jump it goes on only if p < u behind it; an S-ray stops at the liquid core (υ_S = 0).
 * The direct P-waves end at 97,5°, the S-waves at 98,3°, the P-waves through the outer core begin at 144,7° (the full IASP91: 98,3°; 99,2°; 144,6°), those that the inner
 * core turns back or lets through at 110,2°.
 */

export const R_EARTH = 6371;
export const R_CMB = 6371 - 2889; // the core–mantle boundary, km from the centre
export const R_ICB = 6371 - 5154; // the inner core boundary

/** [depth km, υ_P km/s, υ_S km/s]; a repeated depth is a jump. */
const NODES: [number, number, number][] = [
	[0, 5.8, 3.36],
	[20, 5.8, 3.36],
	[20, 6.5, 3.75],
	[35, 6.5, 3.75],
	[35, 8.04, 4.47],
	[210, 8.3, 4.52],
	[410, 9.03, 4.87],
	[410, 9.36, 5.07],
	[660, 10.2, 5.6],
	[660, 10.79, 5.95],
	[760, 11.07, 6.21],
	[2740, 13.65, 7.26],
	[2889, 13.69, 7.3],
	[2889, 8.01, 0],
	[5154, 10.26, 0],
	[5154, 11.09, 3.5],
	[6371, 11.26, 3.67],
];

type Pair = [number, number];
export interface Shell {
	top: number;
	bot: number;
	/** speeds at the top and at the bottom, км/с */
	vp: Pair;
	vs: Pair;
}

/** The shells from the surface down. `solidInner = false` makes the inner core liquid (the outer core continued). */
export const buildShells = (solidInner = true, dz = 10): Shell[] => {
	const shells: Shell[] = [];
	for (let k = 0; k < NODES.length - 1; k++) {
		const [d0, p0, s0] = NODES[k];
		const [d1, p1, s1] = NODES[k + 1];
		if (d1 === d0) continue;
		const liquid = !solidInner && d0 >= 5154;
		const vp = (d: number) => (liquid ? 8.01 + ((10.26 - 8.01) * (d - 2889)) / (5154 - 2889) : p0 + ((p1 - p0) * (d - d0)) / (d1 - d0));
		const vs = (d: number) => (liquid ? 0 : s0 + ((s1 - s0) * (d - d0)) / (d1 - d0));
		const n = Math.max(1, Math.round((d1 - d0) / dz));
		for (let j = 0; j < n; j++) {
			const a = d0 + ((d1 - d0) * j) / n;
			const b = d0 + ((d1 - d0) * (j + 1)) / n;
			shells.push({ top: R_EARTH - a, bot: R_EARTH - b, vp: [vp(a), vp(b)], vs: [vs(a), vs(b)] });
		}
	}
	return shells;
};

export interface Ray {
	/** Points [r km, θ rad from the epicentre] along the ray. */
	pts: [number, number][];
	/** Travel time (s) at every point. */
	times: number[];
	/** The distance from the epicentre where the ray comes back to the surface, degrees; null if it never does. */
	dist: number | null;
	/** Total travel time, s. */
	time: number;
	/** Did the ray reach the inner core (it goes through or is turned back at its boundary)? */
	inner: boolean;
	/** An S ray stopped at the liquid core. */
	stopped: boolean;
}

/** Traces a ray leaving the surface at `i0` degrees from the vertical. */
export const trace = (i0: number, wave: 'P' | 'S', shells: Shell[]): Ray => {
	const speed = (s: Shell) => (wave === 'P' ? s.vp : s.vs);
	const p = (R_EARTH * Math.sin((i0 * Math.PI) / 180)) / speed(shells[0])[0];
	const pts: [number, number][] = [[R_EARTH, 0]];
	const times = [0];
	let [theta, t] = [0, 0];
	let inner = false;
	const done = (dist: number | null, stopped = false): Ray => ({ pts, times, dist, time: t, inner, stopped });
	/** Goes on to the radius r with the angle and the time given. */
	const go = (r: number, dTheta: number, dt: number) => {
		theta += dTheta;
		t += dt;
		pts.push([r, theta]);
		times.push(t);
	};
	// down, remembering the angle and the time of every shell; the way up is its mirror
	const legs: [number, number, number][] = [];
	for (const s of shells) {
		const [v0, v1] = speed(s);
		if (v0 <= 0) return done(null, true);
		const u0 = s.top / v0;
		if (p >= u0) break; // total reflection at a jump
		if (s.bot < R_ICB + 1e-6) inner = true;
		// the innermost shell ends in the center, where the power law has no value: its speed is taken constant
		const b = s.bot > 0 ? Math.log(v0 / v1) / Math.log(s.top / s.bot) : 0;
		const u1 = s.bot / v1;
		const angle = (u: number) => Math.acos(Math.min(1, p / u)) / (1 - b);
		const time = (u: number) => Math.sqrt(Math.max(0, u * u - p * p)) / (1 - b);
		if (p >= u1) {
			// the ray turns inside this shell, at u = p
			const turn = s.top * (p / u0) ** (1 / (1 - b));
			go(turn, angle(u0), time(u0));
			go(s.top, angle(u0), time(u0));
			break;
		}
		const leg: [number, number, number] = [s.top, angle(u0) - angle(u1), time(u0) - time(u1)];
		legs.push(leg);
		go(s.bot, leg[1], leg[2]);
	}
	for (const [r, a, dt] of legs.reverse()) go(r, a, dt);
	return done((theta * 180) / Math.PI);
};

/**
 * Where the rays come back to the surface: a dense fan of rays, then the gaps.
 * Returns the empty intervals (degrees) between 30° and 180° for the given set of arrivals.
 */
export const gaps = (dists: number[], from = 30, step = 0.5) => {
	const n = Math.round((180 - from) / step);
	const hit = new Array(n + 1).fill(false);
	for (const d of dists) {
		const x = Math.min(d % 360, 360 - (d % 360));
		if (x >= from) hit[Math.min(n, Math.floor((x - from) / step))] = true;
	}
	const out: [number, number][] = [];
	let s = -1;
	for (let i = 0; i <= n; i++) {
		if (!hit[i] && s < 0) s = i;
		if (hit[i] && s >= 0) {
			out.push([from + s * step, from + i * step]);
			s = -1;
		}
	}
	if (s >= 0) out.push([from + s * step, 180]);
	return out;
};
