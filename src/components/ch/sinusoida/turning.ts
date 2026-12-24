/**
 * A point that the pupil pulls round a circle with the center at the zero of a plane (live.ts). The angle is counted on, past a full turn and below zero, between
 * `min` and `max` degrees; every arrow key turns by `step`: right and up counterclockwise, left and down back.
 */
import type { plane, Pt } from '../../math/live';
import { RAD } from './wave';

interface Turning {
	name: string;
	min: number;
	max: number;
	/** degrees of one press of an arrow key */
	step: number;
	from: number;
	/** the place of the point: `r` is the radius in the values of the axes */
	at: (deg: number) => Pt;
	/** where a pulled angle really stops */
	snap: (deg: number) => number;
	say: (deg: number) => string;
	show: (deg: number) => void;
}
export const turning = (p: ReturnType<typeof plane>, svg: SVGSVGElement, o: Turning) => {
	let deg = o.from;
	const go = (to: number) => {
		deg = Math.min(o.max, Math.max(o.min, to));
		o.show(deg);
		return o.at(deg);
	};
	const put = p.handle('turn', {
		name: o.name,
		at: o.at(deg),
		step: [0, 0],
		say: () => o.say(deg),
		color: 'green',
		move: ([x, y]) => {
			const raw = Math.atan2(y, x) / RAD - deg;
			return go(o.snap(deg + raw - 360 * Math.round(raw / 360)));
		},
	});
	// the plane moves its handles along the axes; round a circle a key has to turn, so it is caught before
	svg.addEventListener(
		'keydown',
		(e) => {
			const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[(e as KeyboardEvent).key];
			if (!d) return;
			e.preventDefault();
			e.stopPropagation();
			put(go(Math.round((deg + d * o.step) / o.step) * o.step));
		},
		true,
	);
	o.show(deg);
	return (to: number) => put(go(to));
};
