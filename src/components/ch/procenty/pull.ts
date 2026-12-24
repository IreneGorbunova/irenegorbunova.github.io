/** A part of a model that is pulled along the drawing: with a finger, a mouse or the arrow keys. The element needs the class `drag` (textbook styles keep the finger on it). */
import { drag } from '../g7/kit';

interface Options {
	/** the pointer in the coordinates of the drawing */
	to: (p: { x: number; y: number }) => void;
	/** +1 for → and ↑, −1 for ← and ↓ */
	by: (direction: 1 | -1) => void;
}
export const pull = (handle: SVGElement, svg: SVGSVGElement, { to, by }: Options) => {
	drag(handle, svg, { move: to });
	handle.addEventListener('keydown', (e) => {
		const d = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as const)[(e as KeyboardEvent).key as 'ArrowUp'];
		if (!d) return;
		e.preventDefault();
		by(d);
	});
};

/** The nearest multiple of `step` between two limits, without the tails of binary fractions. */
export const snapTo = (v: number, step: number, min: number, max: number) => Number(Math.min(max, Math.max(min, Math.round(v / step) * step)).toFixed(6));
