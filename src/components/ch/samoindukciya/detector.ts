/**
 * Physics of the metal detector model (MetalDetectorLab.astro), shared by the build (field lines) and the client
 * (signal). Lengths in сантиметрах.
 *
 * The search coil is one circular turn of radius A, its plane horizontal. The field of a circular current is
 * integrated by the Biot–Savart law over the turn (NPHI points, midpoint rule; the integrand is periodic, so the rule
 * converges fast away from the wire). Fields are given in units of the field at the coil's center, B_c = μ₀I/(2A).
 *
 * The signal of a small flat object: the coil's changing field makes eddy currents in it, their strength ∝ B_z at the
 * object (the component across the object), and by reciprocity their field gives the coil an EMF ∝ B_z at the object
 * again. So the signal ∝ k·(B_z/B_c)², with k the object's response (size and material, illustrative): it falls off as
 * the sixth power of the distance far from the coil. SIGNAL scales it to «условные единицы»: a coin right under the
 * center of the coil, in its plane, would give 100.
 */
export const A = 12.5; // см, the coil's radius (25 см across)
export const H = 3; // см, the coil's height above the sand
export const SIGNAL = 100;
const NPHI = 256;

/** The coil's field at the point (ρ, z) of a meridian plane (z up from the coil's plane), in units of B_c. */
export const loopField = (rho: number, z: number): [number, number] => {
	let br = 0;
	let bz = 0;
	for (let n = 0; n < NPHI; n++) {
		const phi = ((n + 0.5) * 2 * Math.PI) / NPHI;
		const c = Math.cos(phi);
		const r2 = rho * rho + A * A - 2 * A * rho * c + z * z;
		const r3 = r2 * Math.sqrt(r2);
		br += (z * c) / r3;
		bz += (A - rho * c) / r3;
	}
	const k = (A * A) / NPHI; // (A/2π)·A·(2π/NPHI)
	return [br * k, bz * k];
};

/** The signal of one object with response k at horizontal distance dx from the coil's axis and depth d in the sand. */
export const objectSignal = (k: number, dx: number, d: number) => {
	const bz = loopField(Math.abs(dx), -(H + d))[1];
	return { bz, s: SIGNAL * k * bz * bz };
};

/**
 * A field line of the coil in the meridian plane, traced from (x0, z0) both ways with steps of `ds` см until it
 * closes or leaves the box |x| < bx, zlo < z < zhi. Points in см, x across the coil, z up from its plane.
 */
export const traceLine = (x0: number, z0: number, ds: number, bx: number, zlo: number, zhi: number) => {
	const field = (x: number, z: number): [number, number] => {
		const [br, bz] = loopField(Math.abs(x), z);
		return [Math.sign(x || 1) * br, bz];
	};
	const run = (dir: number) => {
		const pts: [number, number][] = [[x0, z0]];
		let x = x0;
		let z = z0;
		let len = 0;
		for (let i = 0; i < 4000; i++) {
			// RK2 along the unit direction of B
			const [a1, b1] = field(x, z);
			const m1 = Math.hypot(a1, b1) || 1;
			const xm = x + (dir * ds * a1) / m1 / 2;
			const zm = z + (dir * ds * b1) / m1 / 2;
			const [a2, b2] = field(xm, zm);
			const m2 = Math.hypot(a2, b2) || 1;
			x += (dir * ds * a2) / m2;
			z += (dir * ds * b2) / m2;
			len += ds;
			pts.push([x, z]);
			if (len > 4 * ds && Math.hypot(x - x0, z - z0) < ds * 0.9) return { pts, closed: true };
			if (Math.abs(x) > bx || z < zlo || z > zhi) return { pts, closed: false };
		}
		return { pts, closed: false };
	};
	const f = run(1);
	if (f.closed) return f;
	const b = run(-1);
	return { pts: b.pts.reverse().concat(f.pts.slice(1)), closed: false };
};
