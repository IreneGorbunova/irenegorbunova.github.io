/**
 * The person of FrictionTask.astro in the middle of a step to the right: the ball of the rear foot pushes off, the heel of the front foot has just
 * touched the ground. `REAR` and `FRONT` are these two places of contact, `MIDDLE` the middle of the body; the points of the question stand there.
 * One pose, drawn once. A man of 172 см, 1,2 units per см, a step of 70 см.
 */
import { DEG, type Pt } from '@components/people/core';
import { figure } from '@components/people/body';

const S = 1.2;
export const GROUND = 236;
export const REAR: Pt = { x: 112, y: GROUND };
export const FRONT: Pt = { x: REAR.x + 70 * S, y: GROUND };
export const MIDDLE: Pt = { x: 155, y: 134 };

/** The ankle when the point (a, b) см of the shoe (from the ankle, toe to the right, y down) stands at `at` and the foot is turned by `turn`. */
const ankle = (at: Pt, a: number, b: number, turn: number): Pt => ({
	x: at.x - S * (a * Math.cos(turn) - b * Math.sin(turn)),
	y: at.y - S * (a * Math.sin(turn) + b * Math.cos(turn)),
});

export const drawWalker = (g: SVGGElement) => {
	const [push, land] = [34 * DEG, -18 * DEG];
	const down = 90 * DEG;
	figure(g, { s: S, H: 172, clothes: 'indoor', shirt: 'hm-blue', hair: 'short', name: 'walker' }).pose({
		hip: { x: 153, y: 142 },
		lean: 0.05,
		ankles: [ankle(REAR, 13, 7, push), ankle(FRONT, -7.5, 7, land)],
		feet: [push, land],
		planted: [true, true],
		hands: [{ arm: [down - 0.42, 0.35], pose: 'relaxed' }, { arm: [down + 0.36, 0.2], pose: 'relaxed' }],
	});
};
