/**
 * A transparent ball in a focused beam, without DOM. Units: мкм, с, пН. The ball is several wavelengths thick, so the light goes by rays (Ashkin 1992,
 * Biophys. J. 61, 569): a ray bends when it enters and when it leaves, its momentum turns, and the ball gets the opposite push. The force of one ray with all
 * its reflections inside is Ashkin's closed formula; the beam is a cone of rays that fills a lens of the aperture 1,2 evenly.
 * The ball: quartz glass, n = 1,45, 2000 кг/м³, radius 2 мкм. Water: n = 1,33, 1000 кг/м³, 1,0·10⁻³ Па·с. The beam: 3 мВт. In water such a ball has no
 * inertia to speak of: υ = F/(6πηr); the hits of the molecules make it tremble with D = kT/(6πηr).
 * y points up, along the light; (0, 0) of the forces is the brightest place. The nearness of the glass bottom is left out.
 */
export const R = 2;
const [N_WATER, N_BALL] = [1.33, 1.45];
const APERTURE = 1.2;
const POWER = 3e-3; // Вт
/** n·P/c, пН: the force of the beam if the ball swallowed all of it. */
export const UNIT = ((N_WATER * POWER) / 2.998e8) * 1e12;
const DRAG = 6 * Math.PI * 1e-3 * R; // пН·с/мкм: 6πηr
/** Gravity less the force of Archimedes, пН. */
export const WEIGHT = (4 / 3) * Math.PI * R ** 3 * 1e-18 * 1000 * 9.8 * 1e12;
const DIFFUSION = (1.381e-23 * 293 * 1e12) / (DRAG * 1e-6); // мкм²/с
export const SINK = WEIGHT / DRAG; // мкм/с

export interface P {
	x: number;
	y: number;
}
/** The steepest ray of the beam, sin of the angle with the axis. */
export const EDGE = APERTURE / N_WATER;

/** Shares of light reflected at the angle a (from water), light polarized across the plane of incidence and in it. */
const mirrored = (a: number, b: number) => {
	if (a < 1e-6) return [((N_BALL - N_WATER) / (N_BALL + N_WATER)) ** 2, ((N_BALL - N_WATER) / (N_BALL + N_WATER)) ** 2];
	return [(Math.sin(a - b) / Math.sin(a + b)) ** 2, (Math.tan(a - b) / Math.tan(a + b)) ** 2];
};
/** The force of a ray that passes the center at the distance q: along the ray and towards it, in shares of the momentum of its light. */
export const rayForce = (q: number) => {
	const a = Math.asin(q / R);
	const b = Math.asin((q / R) * (N_WATER / N_BALL));
	let [along, toward] = [0, 0];
	for (const r of mirrored(a, b)) {
		const low = 1 + r * r + 2 * r * Math.cos(2 * b);
		along += (1 + r * Math.cos(2 * a) - ((1 - r) ** 2 * (Math.cos(2 * a - 2 * b) + r * Math.cos(2 * a))) / low) / 2;
		toward -= (r * Math.sin(2 * a) - ((1 - r) ** 2 * (Math.sin(2 * a - 2 * b) + r * Math.sin(2 * a))) / low) / 2;
	}
	return { along, toward };
};
const [RINGS, SPOKES] = [14, 16];
const RAYS = Array.from({ length: RINGS * SPOKES }, (_, n) => {
	const s = EDGE * Math.sqrt(((n % RINGS) + 0.5) / RINGS);
	const turn = (Math.PI * (Math.floor(n / RINGS) + 0.5)) / SPOKES; // half of the cone: the other half is its mirror image
	return { x: s * Math.cos(turn), y: Math.sqrt(1 - s * s) };
});
/** The force of the whole beam on the ball with its center at c, пН. */
export const force = (c: P): P => {
	let [x, y] = [0, 0];
	for (const d of RAYS) {
		const along = c.x * d.x + c.y * d.y;
		const [px, py] = [c.x - along * d.x, c.y - along * d.y]; // from the ray to the center, its part in the plane of the drawing
		const q = Math.sqrt(Math.max(0, c.x ** 2 + c.y ** 2 - along ** 2));
		if (q >= R) continue;
		const f = rayForce(q);
		x += f.along * d.x - (q > 1e-9 ? (f.toward * px) / q : 0);
		y += f.along * d.y - (q > 1e-9 ? (f.toward * py) / q : 0);
	}
	return { x: (x * UNIT) / RAYS.length, y: (y * UNIT) / RAYS.length };
};

/** One step of the ball: `focus` is null while the beam is off; `floor` the height of the bottom. `hits` gives numbers with the mean 0 and the spread 1. */
export const step = (ball: P, focus: P | null, floor: number, dt: number, hits: () => number): P => {
	const n = Math.ceil(dt / 0.004);
	const h = dt / n;
	let { x, y } = ball;
	for (let i = 0; i < n; i++) {
		const f = focus ? force({ x: x - focus.x, y: y - focus.y }) : { x: 0, y: 0 };
		const shake = Math.sqrt(2 * DIFFUSION * h);
		x += (f.x / DRAG) * h + shake * hits();
		y = Math.max(floor + R, y + ((f.y - WEIGHT) / DRAG) * h + shake * hits());
	}
	return { x, y };
};

/** The way of a ray through the ball in the plane of the drawing: from `from` in the direction `d`; null if it passes by. */
export const trace = (from: P, d: P, c: P) => {
	const refract = (v: P, n: P, k: number): P => {
		const cos = -(v.x * n.x + v.y * n.y);
		const t = Math.sqrt(1 - k * k * (1 - cos * cos));
		return { x: k * v.x + (k * cos - t) * n.x, y: k * v.y + (k * cos - t) * n.y };
	};
	const along = (c.x - from.x) * d.x + (c.y - from.y) * d.y;
	const q2 = (c.x - from.x) ** 2 + (c.y - from.y) ** 2 - along ** 2;
	if (q2 >= R * R) return null;
	const l = along - Math.sqrt(R * R - q2);
	const a = { x: from.x + l * d.x, y: from.y + l * d.y };
	const inside = refract(d, { x: (a.x - c.x) / R, y: (a.y - c.y) / R }, N_WATER / N_BALL);
	const chord = 2 * ((c.x - a.x) * inside.x + (c.y - a.y) * inside.y);
	const b = { x: a.x + chord * inside.x, y: a.y + chord * inside.y };
	const out = refract(inside, { x: (c.x - b.x) / R, y: (c.y - b.y) / R }, N_BALL / N_WATER);
	// the momentum that the light lost is the push of the ball
	return { a, b, out, push: { x: d.x - out.x, y: d.y - out.y } };
};
