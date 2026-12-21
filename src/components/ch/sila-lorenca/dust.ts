/**
 * A charged dust grain in a uniform horizontal magnetic field and the field of gravity (model DustGrainLab.astro).
 * Axes: x to the right along the entry velocity, y up from the plate; B⃗ is horizontal and points away from the viewer.
 * Equation of motion m·a⃗ = q·υ⃗ × B⃗ + m·g⃗, with Ω = qB/m (signed):
 *   a_x = −Ω·υ_y,  a_y = Ω·υ_x − g.
 * Exact solution for the start (0, H0) with the velocity (υ, 0): a uniform drift υ_d = g/Ω along x (the speed at which
 * qυB = mg) plus a uniform turn of the rest u₀ = υ − υ_d with the angular speed ω = |q|B/m, counterclockwise for q > 0
 * and clockwise for q < 0 (s = sign q):
 *   x(t) = υ_d·t + (u₀/ω)·sin ωt,  y(t) = H0 + s·(u₀/ω)·(1 − cos ωt),
 *   υ_x(t) = υ_d + u₀·cos ωt,      υ_y(t) = s·u₀·sin ωt.
 * So a positive grain slower than υ_d dips by 2(υ_d − υ)/ω and comes back; a faster one rises by 2(υ − υ_d)/ω; a
 * negative one (υ_d < 0) dips by 2(υ + |υ_d|)/ω. The closed form agrees with an RK4 integration to 10⁻¹⁴ м (python).
 * Out of the field region (0 ≤ x ≤ LEN, 0 ≤ y ≤ TOP) only gravity acts.
 */
export const M = 1.0e-15; // кг, the mass of the grain
export const G = 9.8; // м/с²
export const H0 = 0.1; // м, the entry height above the plate
export const LEN = 0.6; // м, the length of the field region and of the plate
export const TOP = 0.32; // м, the height of the field region (the highest path reaches 0,304 м)

export type Motion = { s: number; w: number; vd: number; u0: number };

/** The parameters of the motion for the charge q (Кл, signed), the induction B (Тл) and the entry speed v (м/с). */
export const motion = (q: number, B: number, v: number): Motion => {
	const s = q > 0 ? 1 : -1;
	const w = (Math.abs(q) * B) / M;
	const vd = (s * G) / w;
	return { s, w, vd, u0: v - vd };
};

export const posAt = (R: Motion, t: number) => ({
	x: R.vd * t + (R.u0 / R.w) * Math.sin(R.w * t),
	y: H0 + R.s * (R.u0 / R.w) * (1 - Math.cos(R.w * t)),
});

export const velAt = (R: Motion, t: number) => ({ vx: R.vd + R.u0 * Math.cos(R.w * t), vy: R.s * R.u0 * Math.sin(R.w * t) });

export type Exit = 'plate' | 'right' | 'left' | 'top';

const outside = (p: { x: number; y: number }, t: number) => p.y <= 0 || p.x >= LEN || p.y >= TOP || (t > 0 && p.x < 0);

/**
 * The moment the grain leaves the field region and where: marched in steps of 1/400 of a turn (and at most 1 мс),
 * then bisected to 10⁻⁹ с. `dev` is the largest distance of the path from the entry height, `ymin`/`ymax` its extremes.
 */
export const leave = (R: Motion) => {
	const dt = Math.min((2 * Math.PI) / R.w / 400, 1e-3);
	let t = 0;
	let ymin = H0;
	let ymax = H0;
	for (let k = 1; k < 1e6; k++) {
		const t1 = k * dt;
		const p = posAt(R, t1);
		if (outside(p, t1)) {
			let a = t;
			let b = t1;
			while (b - a > 1e-9) {
				const c = (a + b) / 2;
				if (outside(posAt(R, c), c)) b = c;
				else a = c;
			}
			const pe = posAt(R, b);
			ymin = Math.min(ymin, Math.max(0, pe.y));
			ymax = Math.max(ymax, Math.min(TOP, pe.y));
			const how: Exit = pe.y <= 0 ? 'plate' : pe.x >= LEN ? 'right' : pe.x < 0 ? 'left' : 'top';
			return { t: b, p: pe, how, ymin, ymax, dev: Math.max(H0 - ymin, ymax - H0) };
		}
		ymin = Math.min(ymin, p.y);
		ymax = Math.max(ymax, p.y);
		t = t1;
	}
	throw new Error('the grain never leaves the field');
};
