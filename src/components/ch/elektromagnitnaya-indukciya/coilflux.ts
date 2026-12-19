/**
 * The physics of CoilFluxLab: the field of a coil (finite solenoid) with a current, and the numbers of its readouts.
 *
 * Readouts (the school formula of a long coil): B = μ₀NI/l inside, S = πr², Φ_вит = BS cos α, Φ = NΦ_вит.
 * Drawn field lines: the exact field of a finite solenoid (a cylindrical current sheet of radius a and length L), in the
 * closed form of Derby & Olbert, Am. J. Phys. 78, 229 (2010), with Bulirsch's generalized complete elliptic integral
 * cel(kc, p, c, s). Checked against a sum of 4000 circular loops (scipy ellipk/ellipe): Bz equal to 1e-8 relative.
 * The field scales with NI, so the shape of the lines depends only on a and L; they are traced in centimeters with
 * B₀ = 1 for a current that makes the field point to +z inside.
 */

export const MU0 = 4e-7 * Math.PI; // T·m/A
export const LEN = 0.2; // m, length of the coil
export const CUR = 2; // A
export const PHI_LINE = 0.4e-6; // Wb per drawn line

/** Induction inside a long coil, T. */
export const bInside = (N: number) => (MU0 * N * CUR) / LEN;

/** Bulirsch's cel(kc, p, c, s) = ∫₀^{π/2} (c cos²φ + s sin²φ) / ((cos²φ + p sin²φ) √(cos²φ + kc² sin²φ)) dφ. */
const cel = (kc: number, p: number, c: number, s: number) => {
	let k = Math.abs(kc);
	let pp = p;
	let cc = c;
	let ss = s;
	let em = 1;
	if (p > 0) {
		pp = Math.sqrt(p);
		ss = s / pp;
	} else {
		let f = kc * kc;
		let q = 1 - f;
		const g = 1 - pp;
		f -= pp;
		q *= ss - c * pp;
		pp = Math.sqrt(f / g);
		cc = (c - ss) / g;
		ss = -q / (g * g * pp) + cc * pp;
	}
	let f = cc;
	cc += ss / pp;
	let g = k / pp;
	ss = 2 * (ss + f * g);
	pp += g;
	g = em;
	em += k;
	let kk = k;
	for (let i = 0; i < 40 && Math.abs(g - k) > g * 1e-9; i++) {
		k = 2 * Math.sqrt(kk);
		kk = k * em;
		f = cc;
		cc += ss / pp;
		g = kk / pp;
		ss = 2 * (ss + f * g);
		pp += g;
		g = em;
		em += k;
	}
	return (Math.PI / 2) * (ss + cc * em) / (em * (em + pp));
};

/** Field (Bz, Bρ) of a solenoid of radius a and length L centered at the origin, up to a constant factor. */
export const field = (z: number, rho: number, a: number, L: number): [number, number] => {
	const part = (xi: number): [number, number] => {
		const q = Math.sqrt(xi * xi + (rho + a) ** 2);
		const g = (a - rho) / (a + rho);
		const kc = Math.sqrt((xi * xi + (a - rho) ** 2) / (xi * xi + (a + rho) ** 2));
		return [(a / (a + rho)) * (xi / q) * cel(kc, g * g, 1, g), (a / q) * cel(kc, 1, 1, -1)];
	};
	const [z1, r1] = part(z + L / 2);
	const [z2, r2] = part(z - L / 2);
	return [z1 - z2, r1 - r2];
};

export type Line = { pts: [number, number][]; back: boolean };

/**
 * The field line through (z = 0, ρ = rho0) inside the coil, traced toward +z (RK4, step h cm) until it comes back to
 * the middle plane outside the coil (back = true) or leaves the box |z| ≤ zMax, ρ ≤ rMax. Points are (z, ρ) in cm.
 */
export const traceLine = (rho0: number, a: number, L: number, zMax: number, rMax: number, h = 0.05): Line => {
	const dir = (z: number, r: number): [number, number] => {
		const [bz, br] = field(z, Math.max(r, 1e-6), a, L);
		const m = Math.hypot(bz, br) || 1;
		return [bz / m, br / m];
	};
	let z = 0;
	let r = rho0;
	const pts: [number, number][] = [[z, r]];
	if (rho0 < 1e-9) {
		pts.push([zMax, 0]);
		return { pts, back: false };
	}
	for (let i = 0; i < 20000; i++) {
		const [k1z, k1r] = dir(z, r);
		const [k2z, k2r] = dir(z + (h / 2) * k1z, r + (h / 2) * k1r);
		const [k3z, k3r] = dir(z + (h / 2) * k2z, r + (h / 2) * k2r);
		const [k4z, k4r] = dir(z + h * k3z, r + h * k3r);
		const nz = z + (h / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
		const nr = r + (h / 6) * (k1r + 2 * k2r + 2 * k3r + k4r);
		if (z > 0 && nz <= 0 && nr > a) {
			const t = z / (z - nz);
			pts.push([0, r + t * (nr - r)]);
			return { pts, back: true };
		}
		z = nz;
		r = nr;
		pts.push([z, r]);
		if (Math.abs(z) > zMax || r > rMax) return { pts, back: false };
	}
	return { pts, back: false };
};

/** Positions of k lines spread evenly over a disk of radius R (a sunflower pattern), as (x, y). */
export const disk = (k: number, R: number): [number, number][] => {
	const out: [number, number][] = [];
	if (k === 1) return [[0, 0]]; // a single line goes along the axis, as in the side view
	const GA = Math.PI * (3 - Math.sqrt(5));
	for (let i = 0; i < k; i++) {
		const rr = R * Math.sqrt((i + 0.5) / k);
		out.push([rr * Math.cos(i * GA), rr * Math.sin(i * GA)]);
	}
	return out;
};
