/**
 * Geometry and kinematics of the anchor (Graham, dead-beat) escapement of EscapementPicture.astro. Pure functions, no
 * DOM. Units: the radius of the escape wheel's tooth tips is 1; angles in radians; screen coordinates (y down) with the
 * wheel's center at (0, 0) and the anchor's pivot P straight below it at distance √2, so that the lines from P that
 * touch the tip circle meet it 45° to either side of the bottom: the two pallets span 90° of the wheel, 7½ teeth of 30.
 *
 * The wheel (30 pointed teeth, pitch 12°) is pulled by the weight so that its lower teeth move left → right (its angle
 * decreases on screen). A tooth near the left pallet moves toward P, near the right one away from P, so:
 *   left pallet: its locking face is an arc about P on its outer side (radius 1 + W/2), the right one on its inner side
 *     (1 − W/2). An arc about P slides along itself when the anchor turns, so a locked tooth stays still (dead beat);
 *   each pallet ends, on the side that dips into the wheel, in a slanted impulse face: when the anchor has turned far
 *     enough to free the tooth, the tooth slides along this face and pushes the pallet on (the push that keeps the
 *     pendulum going), then drops off its corner and the wheel turns freely until a tooth lands on the other pallet's
 *     locking face.
 * The anchor turns with the pendulum (angle ψ, positive clockwise on screen: the left pallet goes into the wheel, the
 * right one comes out). The wheel's angle is not prescribed: it is the largest turn the weight can make without any
 * tooth entering a pallet (`advanceWheel`, bisection on a collision test of the outlines), so the wheel moves only when
 * a pallet lets a tooth go and a tooth never passes through a pallet. The drawn swing is ±6° (a real seconds pendulum
 * with this escapement swings about ±2–3°); everything else follows from the outlines.
 */

export type P2 = [number, number];

export const TEETH = 30;
export const PITCH = (2 * Math.PI) / TEETH;
const D = Math.PI / 180;
/** The anchor's pivot below the wheel's center. */
export const PIVOT: P2 = [0, Math.SQRT2];
/** Pallet width across the tooth path; anchor turn during the push; locking face length (angle about P). */
export const W = 0.07;
export const LIFT = 3.5 * D;
export const SPAN = 9 * D;
/** Drawn swing of the pendulum and the anchor. */
export const SWING = 6 * D;
/** Tooth: tip on the radius 1, the base on the radius ROOT from TA to TB behind the tip (teeth lean forward). */
export const ROOT = 0.75;
const TA = 3 * D;
const TB = 6 * D;
/** Shift of the impulse corners from the tangent points (angle about P); chosen so that a tooth always lands on a locking face. */
export const CORNER = -1 * D;

const aLeft = Math.atan2(Math.sin(135 * D) - PIVOT[1], Math.cos(135 * D)); // −135°
const aRight = Math.atan2(Math.sin(45 * D) - PIVOT[1], Math.cos(45 * D)); // −45°

/** Angle of tooth k's tip on screen when the wheel has turned by `al` (the wheel turns as al grows). */
export const toothAngle = (k: number, al: number) => Math.PI / 2 + PITCH * k - al;

/** Outline of tooth k: tip, the base behind it, the base under it. */
export const tooth = (k: number, al: number): P2[] => {
	const th = toothAngle(k, al);
	return [
		[Math.cos(th), Math.sin(th)],
		[ROOT * Math.cos(th + TB), ROOT * Math.sin(th + TB)],
		[ROOT * Math.cos(th + TA), ROOT * Math.sin(th + TA)],
	];
};

const about = (r: number, a: number, psi: number): P2 => [PIVOT[0] + r * Math.cos(a + psi), PIVOT[1] + r * Math.sin(a + psi)];

/**
 * Outlines of the two pallets when the anchor is turned by psi: [left, right], each a closed polygon (arcs in n steps),
 * starting with the locking face. Also the impulse faces as segments, for the picture.
 */
export const pallets = (psi: number, n = 12) => {
	const ac = aLeft + CORNER;
	const left: P2[] = [];
	for (let i = 0; i <= n; i++) left.push(about(1 + W / 2, ac - SPAN + (SPAN * i) / n, psi));
	for (let i = 0; i <= n; i++) left.push(about(1 - W / 2, ac + LIFT - ((SPAN + LIFT) * i) / n, psi));
	const bc = aRight - CORNER;
	const right: P2[] = [];
	for (let i = 0; i <= n; i++) right.push(about(1 - W / 2, bc + SPAN - (SPAN * i) / n, psi));
	for (let i = 0; i <= n; i++) right.push(about(1 + W / 2, bc - LIFT + ((SPAN + LIFT) * i) / n, psi));
	return {
		left,
		right,
		impulse: [
			[about(1 + W / 2, ac, psi), about(1 - W / 2, ac + LIFT, psi)],
			[about(1 - W / 2, bc, psi), about(1 + W / 2, bc - LIFT, psi)],
		] as [P2, P2][],
	};
};

const inside = (p: P2, poly: P2[]) => {
	let c = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		const [x1, y1] = poly[i];
		const [x2, y2] = poly[j];
		if (y1 > p[1] !== y2 > p[1] && p[0] < x1 + ((p[1] - y1) * (x2 - x1)) / (y2 - y1)) c = !c;
	}
	return c;
};

/** Teeth that can touch a pallet: the tips within 25° of the tangent points. */
const nearTeeth = (al: number) => {
	const out: number[] = [];
	for (let k = 0; k < TEETH; k++) {
		const th = ((toothAngle(k, al) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
		if (Math.abs(th - 135 * D) < 25 * D || Math.abs(th - 45 * D) < 25 * D) out.push(k);
	}
	return out;
};

/** Which pallet (0 left, 1 right) a tooth overlaps at wheel turn al and anchor turn psi, or −1. */
export const overlap = (al: number, psi: number): number => {
	const pal = pallets(psi);
	for (const k of nearTeeth(al)) {
		const t = tooth(k, al);
		for (const [i, poly] of [pal.left, pal.right].entries()) {
			if (t.some((v) => inside(v, poly))) return i;
			for (let j = 0; j < poly.length; j += 2) if (inside(poly[j], t)) return i;
		}
	}
	return -1;
};

/**
 * One step of the wheel: from turn al at the anchor turn psi, the weight turns it by at most `most` (its free speed
 * times the step); the result is the largest turn without overlap, and which pallet stopped it (−1: free). A tooth that
 * a pallet presses back (only possible in the very first steps from an arbitrary start) is pushed back.
 */
export const advanceWheel = (al: number, psi: number, most: number): { al: number; by: number } => {
	if (overlap(al, psi) >= 0) {
		let lo = al - PITCH / 4;
		let hi = al;
		for (let i = 0; i < 24; i++) {
			const m = (lo + hi) / 2;
			if (overlap(m, psi) >= 0) hi = m;
			else lo = m;
		}
		return { al: lo, by: overlap(hi, psi) };
	}
	const by = overlap(al + most, psi);
	if (by < 0) return { al: al + most, by };
	let lo = al;
	let hi = al + most;
	for (let i = 0; i < 18; i++) {
		const m = (lo + hi) / 2;
		if (overlap(m, psi) >= 0) hi = m;
		else lo = m;
	}
	return { al: lo, by };
};

/**
 * The steady cycle over one period T of the pendulum ψ = SWING·sin(2πt/T): the wheel's turn (from the start of the
 * period) at n + 1 equal steps, and which pallet held or pushed the tooth at each step. Runs three periods from rest
 * to settle and returns the third. The free speed of the wheel `free` (rad/s) sets how fast it drops.
 */
export const cycle = (T: number, n = 480, free = 200 * D) => {
	const dt = T / n;
	// start: the first wheel turn without overlap at ψ = 0
	let al = 0;
	while (overlap(al, 0) >= 0) al += 0.05 * D;
	let turn0 = 0;
	const al3: number[] = [];
	const by3: number[] = [];
	for (let p = 0; p < 3; p++) {
		for (let i = 0; i <= n; i++) {
			if (p < 2 && i === n) break;
			const psi = SWING * Math.sin((2 * Math.PI * (p * n + i)) / n);
			const s = advanceWheel(al, psi, free * dt);
			al = s.al;
			if (p === 2) {
				if (i === 0) turn0 = al;
				al3.push(al - turn0);
				by3.push(s.by);
			}
		}
	}
	return { al0: turn0, al: al3, by: by3, dt };
};
