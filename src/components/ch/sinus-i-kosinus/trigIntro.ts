/** The road, the motion of the robots and the boom of the opening scenes (px of the drawings, seconds). */
import type { Pt } from '../../math/plane';

const M = 57; // px per meter
const [LOW, HIGH] = [200, 160];
const LEFT = { foot: 60, top: 60 + 40 / Math.tan((36 * Math.PI) / 180) }; // the steep ramp
const RIGHT = { top: 186, foot: 186 + 40 / Math.tan((14 * Math.PI) / 180) }; // the gentle one
export const ROAD: Pt[] = [[-60, LOW], [LEFT.foot, LOW], [LEFT.top, HIGH], [RIGHT.top, HIGH], [RIGHT.foot, LOW], [440, LOW]];
const roadY = (x: number) => {
	const i = Math.max(1, ROAD.findIndex(([px]) => px >= x));
	const [[x0, y0], [x1, y1]] = [ROAD[i - 1], ROAD[i]];
	return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};

const BASE = 19; // px between the outer wheels
/** A robot whose lower outer wheel stands at x: the middle between its wheels and the tilt of its body, degrees clockwise. */
export const stand = (x: number, side: 'left' | 'right') => {
	const dir = side === 'left' ? 1 : -1; // the way to the door
	const a: Pt = [x, roadY(x)];
	let [lo, hi] = [0, BASE]; // the horizontal distance of the other wheel, found by halving
	for (let i = 0; i < 20; i++) {
		const mid = (lo + hi) / 2;
		if (Math.hypot(mid, roadY(x + dir * mid) - a[1]) < BASE) lo = mid;
		else hi = mid;
	}
	const b: Pt = [x + dir * hi, roadY(x + dir * hi)];
	return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, tilt: (Math.atan2((b[1] - a[1]) * dir, hi) * 180) / Math.PI };
};

export const RAMPS_TIME = 7;
const V0 = 1.6 * M; // the run of the left robot
const A = 2.2 * M; // its deceleration on the steep ramp, the same up and down
const COS = Math.cos((36 * Math.PI) / 180);
const CLIMB = (2 * V0) / A; // s: up and back
const WAIT = 0.5; // s between two tries
const RUN = 20; // px of the level road before the ramp
const TRY = RUN / (V0 / 2) + CLIMB + RUN / (V0 / 2) + WAIT;
/** The left robot: the place of its rear wheel and the turning of its wheels (they turn forward all the time it is on the ramp). */
export const leftWay = (time: number) => {
	const start = LEFT.foot - BASE - RUN; // its front wheel is then RUN before the ramp
	const t = (time - 0.4) % TRY;
	if (time < 0.4 || time > 0.4 + 2 * TRY) return { x: start, rolled: 0 };
	const speedUp = (2 * RUN) / V0; // evenly from rest to V0
	if (t < speedUp) return { x: start + (V0 * t * t) / (2 * speedUp), rolled: (V0 * t * t) / (2 * speedUp) };
	const c = t - speedUp;
	// the front wheel climbs the ramp, the rear one still stands on the level road most of the way
	if (c < CLIMB) return { x: start + RUN + (V0 * c - (A * c * c) / 2) * COS, rolled: RUN + V0 * c };
	const b = Math.min(c - CLIMB, speedUp);
	return { x: start + RUN - V0 * b + (V0 * b * b) / (2 * speedUp), rolled: RUN + V0 * CLIMB - V0 * b };
};
const V = 0.65 * M;
/** The right robot goes at one speed from the right edge to the door and stops there. */
export const rightWay = (time: number) => {
	const from = 366;
	const to = 159.5;
	const x = Math.max(to, from - V * Math.max(0, time - 0.2));
	return { x, rolled: from - x };
};

export const BOOM = { pivot: [92, 158] as Pt, length: 150, from: 18, to: 68 };
