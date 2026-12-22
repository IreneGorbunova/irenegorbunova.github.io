/**
 * The light of a muon in a neutrino telescope (NeutrinoTelescopeLab). Pure functions, no DOM. Lengths in м, y is the depth (down), times in с.
 *
 * The muon flies along a straight line with the speed c. Its light leaves the line at the angle θ, cos θ = 1/n, n = 1,34 (θ = 41,7°), so a sensor
 * at the distance d from the line, whose foot of the perpendicular lies at l along the line, sees the light at t = (l + d·√(n² − 1))/c.
 * A sensor fires when d ≤ 60 м (blue light is absorbed in the water of Baikal over about 20–25 м; a bright track is seen from several such
 * lengths). The line: φ is counted from «straight up» to the right, p is its shift from the center of the array along (cos φ; sin φ).
 * The array: a vertical cut with 4 strings 60 м apart, 8 sensors on each at the depths 750 … 1275 м, every fifth of the real ones (36 sensors
 * 15 м apart on a string of Baikal-GVD).
 */
export const C = 299792458; // м/с
export const N_WATER = 1.34;
export const CONE = Math.acos(1 / N_WATER); // rad
export const REACH = 60; // м
export const CENTER = { x: 0, y: 1012.5 };
export const STRINGS = [-90, -30, 30, 90];
export const DEPTHS = Array.from({ length: 8 }, (_, i) => 750 + 75 * i);
export interface Sensor {
	x: number;
	y: number;
}
export const SENSORS: Sensor[] = STRINGS.flatMap((x) => DEPTHS.map((y) => ({ x, y })));

export interface Line {
	phi: number; // degrees
	p: number; // м
}
/** The direction of flight and the point of the line nearest to the center. */
export const lineOf = ({ phi, p }: Line) => {
	const a = (phi * Math.PI) / 180;
	return { dir: { x: Math.sin(a), y: -Math.cos(a) }, foot: { x: CENTER.x + p * Math.cos(a), y: CENTER.y + p * Math.sin(a) } };
};
/** l, the way along the line to the foot of the perpendicular from s, and d, the distance of s from the line. */
export const project = (ln: Line, s: Sensor) => {
	const { dir, foot } = lineOf(ln);
	const v = { x: s.x - foot.x, y: s.y - foot.y };
	return { l: v.x * dir.x + v.y * dir.y, d: Math.abs(v.x * dir.y - v.y * dir.x) };
};
/** The time of the flash at the sensor s; zero when the muon is at the foot point nearest to the center. */
export const flashTime = (ln: Line, s: Sensor) => {
	const { l, d } = project(ln, s);
	return (l + d * Math.sqrt(N_WATER ** 2 - 1)) / C;
};

export interface Flash {
	i: number; // the index in SENSORS
	t: number; // с from the first flash
}
/** The flashes of an event in the order of time, and the moment t0 (on the clock of flashTime) of the first one. */
export const record = (ln: Line): { flashes: Flash[]; t0: number } => {
	const hits = SENSORS.map((s, i) => ({ i, t: flashTime(ln, s), d: project(ln, s).d })).filter((h) => h.d <= REACH + 1e-9);
	hits.sort((a, b) => a.t - b.t);
	const t0 = hits[0].t;
	return { flashes: hits.map((h) => ({ i: h.i, t: h.t - t0 })), t0 };
};
/** Measured minus expected time of every flash, с, for the pupil's line, without the common shift; positive: the sensor fired later. */
export const residuals = (flashes: Flash[], guess: Line) => {
	const raw = flashes.map((f) => f.t - flashTime(guess, SENSORS[f.i]));
	const mean = raw.reduce((s, v) => s + v, 0) / raw.length;
	return raw.map((v) => v - mean);
};
const meanAbs = (v: number[]) => v.reduce((s, x) => s + Math.abs(x), 0) / v.length;

export const EVENTS: Line[] = [
	{ phi: 20, p: -15 },
	{ phi: 165, p: 20 },
	{ phi: -55, p: 25 },
];

// ---------------------------------------------------------------- the search for the line, one step of a slider at a time

export const STEP = 5; // degrees and м
export const LIMIT = { phi: 180, p: 90 };
/** The mean difference in whole нс, the number that the pupil sees and steers by. */
export const misfit = (flashes: Flash[], g: Line) => Math.round(meanAbs(residuals(flashes, g)) * 1e9);
const inside = (g: Line) => Math.abs(g.phi) <= LIMIT.phi && Math.abs(g.p) <= LIMIT.p;
/**
 * The angle and the shift act on the times together, so the mean difference has places where no single step of one slider lowers it, though
 * the line is wrong. What to do there:
 *   'end'    the slider of the angle is at ±180°, which is one direction; the search goes on from its other end;
 *   'aside'  all sensors that fired lie on one side of the line: a shift then changes all times alike, so the line has to come
 *            nearer to them before the difference falls;
 *   'turn'   turn on by 5° to the side `clockwise` and find the shift anew: within a few turns the difference is less than before.
 * null: some single step lowers the difference, or the line is right.
 */
export type Advice = { kind: 'end' } | { kind: 'aside' } | { kind: 'turn'; clockwise: boolean } | null;
export const advise = (flashes: Flash[], g: Line, truth: Line): Advice => {
	const now = misfit(flashes, g);
	const better = (h: Line) => inside(h) && misfit(flashes, h) < now;
	if (now === 0) return null;
	for (const d of [-STEP, STEP]) if (better({ phi: g.phi + d, p: g.p }) || better({ phi: g.phi, p: g.p + d })) return null;
	if (Math.abs(g.phi) === LIMIT.phi && better({ phi: -g.phi + Math.sign(g.phi) * STEP, p: g.p })) return { kind: 'end' };
	if (oneSide(flashes, g) && [-STEP, STEP].some((d) => slopeAhead(flashes, g, d))) return { kind: 'aside' };
	return { kind: 'turn', clockwise: (((truth.phi - g.phi) % 360) + 360) % 360 < 180 };
};
/** Whether shifting on by steps of d keeps the difference for a while and then lowers it. */
const slopeAhead = (flashes: Flash[], g: Line, d: number) => {
	const now = misfit(flashes, g);
	for (let p = g.p + d; Math.abs(p) <= LIMIT.p; p += d) {
		const v = misfit(flashes, { phi: g.phi, p });
		if (v !== now) return v < now;
	}
	return false;
};
/** Whether all sensors that fired lie on one side of the line. */
const oneSide = (flashes: Flash[], g: Line) => {
	const { dir, foot } = lineOf(g);
	const sides = flashes.map(({ i }) => Math.sign((SENSORS[i].x - foot.x) * dir.y - (SENSORS[i].y - foot.y) * dir.x));
	return !(sides.includes(1) && sides.includes(-1));
};

const R_EARTH = 6371; // км
/** The way through the Earth of a neutrino that comes to the surface at the angle φ to «straight up», км (0 from above). */
export const chord = (phi: number) => Math.max(0, 2 * R_EARTH * Math.cos((phi * Math.PI) / 180));
