/** Numbered works or tasks of one frame (Expert.astro, Justify.astro): one shows at a time, the finished ones are marked and remembered. */
export const cases = (root: HTMLElement, key: string) => {
	const all = [...root.querySelectorAll<HTMLElement>('[data-case]')];
	const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
	const read = (): number[] => {
		try {
			return JSON.parse(localStorage.getItem(key) ?? '[]');
		} catch {
			return [];
		}
	};
	const paint = () => read().forEach((i) => dots[i]?.classList.add('is-done'));
	let now = 0;
	const show = (i: number) => {
		now = i;
		all.forEach((c, k) => (c.hidden = k !== i));
		dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current')));
	};
	dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
	paint();
	return {
		all,
		/** the case is finished */
		done: (i: number) => {
			try {
				localStorage.setItem(key, JSON.stringify([...new Set([...read(), i])]));
			} catch {}
			dots[i]?.classList.add('is-done');
		},
		/** to the next case, its top in view */
		next: () => {
			if (now >= all.length - 1) return;
			show(now + 1);
			if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
			dots[now]?.focus({ preventScroll: true });
		},
	};
};
