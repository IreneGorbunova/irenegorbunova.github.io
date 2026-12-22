/** The wiring of SpectrumSlider.astro. */
import { colourName, lightColor } from './physics';

export const spectrum = (fig: Element, on: (nm: number) => void) => {
	const input = fig.querySelector<HTMLInputElement>('.fe-spec [data-in="nm"]')!;
	const box = input.closest<HTMLElement>('.fe-spec')!;
	const out = box.querySelector('[data-o="nm"]')!;
	const mark = box.querySelector<HTMLElement>('[data-mark]')!;
	const nm = () => +input.value;
	const show = () => {
		input.style.setProperty('--light', lightColor(nm()));
		out.textContent = `${nm()}\u00a0нм, ${colourName(nm())}`;
	};
	input.addEventListener('input', () => {
		show();
		on(nm());
	});
	show();
	return {
		nm,
		set: (v: number) => {
			input.value = String(v);
			show();
		},
		/** The mark of the red boundary at `v` нм; null takes it away. */
		mark: (v: number | null) => {
			mark.classList.toggle('is-off', v === null);
			box.classList.toggle('is-marked', v !== null);
			if (v === null) return;
			mark.style.setProperty('--at', ((v - +input.min) / (+input.max - +input.min)).toFixed(4));
			mark.firstElementChild!.innerHTML = `<i>λ</i><sub>кр</sub>&nbsp;=&nbsp;${Math.round(v)}&nbsp;нм`;
		},
	};
};
