/** Client helpers of the models of «Отражение и преломление света»: shared parts of other chapters and a play button. */
export { stage, slider } from '../radiosvyaz/ui';
export { loop, segment, k, fmt, tex, clamp, svgPoint } from '../g7/kit';

/** The button data-play of a model: «Пауза» while it runs, «Пуск» while it stands. */
export const playButton = (root: Element, running: boolean, on: (run: boolean) => void) => {
	const b = root.querySelector<HTMLButtonElement>('[data-play]')!;
	let run = running;
	const show = () => (b.textContent = run ? 'Пауза' : 'Пуск');
	const set = (v: boolean) => {
		run = v;
		show();
		on(v);
	};
	b.addEventListener('click', () => set(!run));
	show();
	return { get on() { return run; }, set };
};
/** A switch button (aria-pressed). */
export const toggle = (b: HTMLButtonElement, on: (v: boolean) => void) =>
	b.addEventListener('click', () => {
		const v = b.getAttribute('aria-pressed') !== 'true';
		b.setAttribute('aria-pressed', String(v));
		on(v);
	});
