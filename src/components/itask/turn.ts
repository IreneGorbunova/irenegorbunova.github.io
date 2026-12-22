/** The hand of Turn.astro in the browser: pulled by its ring, set by a tap in the picture, or turned with the arrow keys. */
import { svgPoint } from '../ch/g7/kit';
import { apart } from './spec';
import type { Tool } from './tool';

const STEP = 5; // degrees

export const turnTool = (svg: SVGSVGElement, root: SVGGElement): Tool => {
	const hand = root.querySelector<SVGGElement>('[data-hand]')!;
	const grip = root.querySelector<SVGGElement>('[data-grip]')!;
	const [x, y, from] = [root.dataset.x, root.dataset.y, root.dataset.from].map(Number);
	const limits = root.dataset.min === undefined ? null : [Number(root.dataset.min), Number(root.dataset.max)];
	let angle = from;
	let touched = false;
	let locked = true;
	let zero = 0;
	let changed = () => {};

	const paint = () => {
		hand.setAttribute('transform', `rotate(${angle})`);
		grip.setAttribute('aria-valuenow', String(angle));
		grip.setAttribute('aria-valuetext', `${angle}°`);
	};
	const set = (a: number) => {
		if (locked) return;
		let next = Math.round(a / STEP) * STEP;
		if (limits) {
			const [lo, hi] = limits;
			while (next < (lo + hi) / 2 - 180) next += 360;
			while (next > (lo + hi) / 2 + 180) next -= 360;
			next = Math.min(hi, Math.max(lo, next));
		} else next = ((next % 360) + 360) % 360;
		if (next === angle && touched) return;
		touched = true;
		angle = next;
		paint();
		changed();
	};
	const toward = (e: MouseEvent) => {
		const at = svgPoint(svg, e);
		if (Math.hypot(at.x - x, at.y - y) > 8) set((Math.atan2(at.x - x, y - at.y) * 180) / Math.PI);
	};
	grip.addEventListener('pointerdown', (e) => {
		if (!locked && e.button === 0) grip.setPointerCapture(e.pointerId);
	});
	grip.addEventListener('pointermove', (e) => {
		if (grip.hasPointerCapture(e.pointerId)) toward(e);
	});
	svg.addEventListener('click', (e) => {
		if (!(e.target as Element).closest('[data-grip]')) toward(e);
	});
	grip.addEventListener('keydown', (e) => {
		const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6 }[e.key];
		if (!by || locked) return;
		e.preventDefault();
		set(angle + by * STEP);
	});

	return {
		given: () => ({ kind: 'turn', angle: touched ? angle : null }),
		says: () => ({ angle: `${apart(angle, zero)}°` }),
		reset: (rule) => {
			const active = rule !== null;
			if (rule?.kind === 'turn') zero = rule.zero;
			angle = from;
			touched = false;
			locked = !active;
			root.classList.remove('is-right');
			root.classList.toggle('is-live', active);
			grip.tabIndex = active ? 0 : -1;
			paint();
		},
		finish: (r) => {
			if (r.kind !== 'turn') return;
			angle = r.value;
			locked = true;
			root.classList.add('is-right');
			root.classList.remove('is-live');
			grip.tabIndex = -1;
			paint();
		},
		onChange: (f) => (changed = f),
	};
};
