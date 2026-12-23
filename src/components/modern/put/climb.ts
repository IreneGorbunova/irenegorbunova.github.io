/**
 * The person of the staircase (Ladder.astro), drawn with the people kit: a stand on a tread and one step up. The steps are high,
 * about a third of the height of the person, so the person first sets one foot on the next tread and then rises on it.
 * All lengths in px of the screen.
 */
import { ANKLE_CM, DEG, SKELETON, clamp, ease, lerp, type Age, type FigurePose, type HandTarget, type Pt } from '@components/people';

const part = (u: number, a: number, b: number) => ease(clamp((u - a) / (b - a), 0, 1));

/** `from`: the point of the tread under the heels, `to`: the same point one tread higher; `lead`: the foot that goes first (0 near, 1 far); u from 0 to 1. */
export const climbPose = (from: Pt, to: Pt, u: number, lead: 0 | 1, s: number, H: number, age: Age): FigurePose => {
	const px = s * H;
	const sole = ANKLE_CM.trainer * s * Math.min(1, H / 172);
	const h = from.y - to.y;
	const clear = 0.025 * px;
	const foot = (a: number, b: number, c: number, d: number): Pt => ({
		x: lerp(from.x, to.x, part(u, b, c)),
		y: from.y - sole - (h + clear) * part(u, a, b + 0.06) + clear * part(u, c - 0.05, d),
	});
	const first = foot(0, 0.2, 0.36, 0.42);
	const second = foot(0.42, 0.68, 0.88, 0.96);
	const [near, far] = lead === 0 ? [first, second] : [second, first];
	const lift = part(u, 0.44, 0.9);
	const back = part(u, 0.02, 0.2) * (1 - part(u, 0.3, 0.5));
	const swing = Math.sin(Math.PI * u) * (lead === 0 ? -1 : 1); // the arm goes forward with the opposite leg
	const arm = (k: 1 | -1): HandTarget => ({ arm: [(90 - 38 * k * swing) * DEG, 0.25 + 0.35 * Math.abs(swing)], pose: 'relaxed' });
	return {
		hip: { x: lerp(from.x, to.x, part(u, 0.3, 0.86)) + 0.035 * px - 0.075 * px * back, y: from.y - (SKELETON[age].hip - 0.008) * px - h * lift },
		lean: 0.02 + 0.3 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 2,
		head: 0.1 * Math.sin(Math.PI * u),
		ankles: [{ x: near.x + 0.028 * px, y: near.y }, far],
		feet: [0, 0],
		hands: [arm(1), arm(-1)],
	};
};
