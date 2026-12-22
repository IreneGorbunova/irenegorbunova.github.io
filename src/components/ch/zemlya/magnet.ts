/**
 * The magnetosphere in the plane of the noon and midnight meridian, in radii of the Earth; the Sun on the left (−x), the tail to the right.
 * Boundary (Shue et al., 1998): ρ(θ) = 10·(2/(1 + cos θ))^0,585 with θ from the direction to the Sun: 10 in front, 15 over the poles.
 * Field lines: those of a dipole, ρ = L sin²θ′, pressed by ρ → ρ/(1 + (ρ/ρ_b)⁴)^¼ so that none crosses the boundary, and drawn out on the night side; the open
 * lines of the polar caps run into the tail. This is a sketch of the true field, not a calculation of it.
 * Solar wind: an axially symmetric flow around the boundary that keeps its flux, y² = b² + Y(x)² with the distance b of the particle from the axis far away.
 */
type Pt = [number, number];
const ALPHA = 0.585;
export const NOSE = 10;
export const boundaryAt = (theta: number) => NOSE * (2 / (1 + Math.cos(theta))) ** ALPHA;
export const boundary = (to = 150, step = 2): Pt[] => {
	const out: Pt[] = [];
	for (let d = -to; d <= to; d += step) {
		const t = (d * Math.PI) / 180;
		out.push([-boundaryAt(t) * Math.cos(t), boundaryAt(t) * Math.sin(t)]);
	}
	return out;
};
/** Half-width of the magnetosphere at x, 0 in front of it. */
export const halfWidth = (x: number) => {
	if (x <= -NOSE) return 0;
	let [a, b] = [0, Math.PI - 0.02];
	for (let i = 0; i < 40; i++) {
		const m = (a + b) / 2;
		if (-boundaryAt(m) * Math.cos(m) < x) a = m;
		else b = m;
	}
	return boundaryAt(a) * Math.sin(a);
};
const press = ([x, y]: Pt): Pt => {
	const r = Math.hypot(x, y);
	const b = boundaryAt(Math.atan2(y, -x)) * 0.97;
	const k = 1 / (1 + (r / b) ** 4) ** 0.25;
	return [x * k, y * k];
};
/** A closed line of the dipole that crosses the plane of the equator at the distance L; side −1 the day, 1 the night. */
export const closedLine = (L: number, side: 1 | -1, n = 60): Pt[] => {
	const start = Math.asin(Math.sqrt(1 / L));
	return Array.from({ length: n + 1 }, (_, i) => {
		const t = start + ((Math.PI - 2 * start) * i) / n; // from the magnetic pole
		const r = L * Math.sin(t) ** 2;
		const x = r * Math.sin(t);
		return press([side * (side > 0 ? x * (1 + 0.02 * x * x) : x), r * Math.cos(t)]);
	});
};
/** An open line of a polar cap: from the Earth into the tail at the part f of the half-width; pole 1 the north, −1 the south. */
export const openLine = (f: number, pole: 1 | -1, to: number, n = 60): Pt[] => {
	const out: Pt[] = [];
	for (let i = 0; i <= n; i++) {
		const x = (to * i * i) / (n * n);
		const up = f * halfWidth(x);
		out.push([x + 0.1 * (1 - f), pole * (0.99 + (up - 0.99) * (1 - Math.exp(-x / (1.1 + 1.6 * (1 - f)) - (x > 0 ? 0.35 * (1 - Math.exp(-x * 4)) : 0))))]);
	}
	return out;
};
export const windY = (b: number, x: number) => Math.sign(b) * Math.hypot(b, halfWidth(x));
