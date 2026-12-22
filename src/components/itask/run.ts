/**
 * The interactive tasks in the browser: one loop over the frames of the page (Itask.astro). The rules (what is right, which
 * hint fits, which case comes next) are in spec.ts; the arrow in the picture is arrow.ts.
 */
import { arrowPicker, type ArrowPicker } from './arrow';
import { DIRS, judge, nextCase, type Given, type Rule } from './spec';

const KEY = 'ig:itask:';
const load = (id: string, count: number): Set<number> => {
	try {
		const list: unknown = JSON.parse(localStorage.getItem(KEY + id) ?? '[]');
		if (Array.isArray(list)) return new Set(list.filter((i) => Number.isInteger(i) && i >= 0 && i < count));
	} catch {}
	return new Set();
};
const save = (id: string, solved: Set<number>) => {
	try {
		if (solved.size) localStorage.setItem(KEY + id, JSON.stringify([...solved].sort((a, b) => a - b)));
		else localStorage.removeItem(KEY + id);
	} catch {}
};

type State = 'ask' | 'hint' | 'done';
interface Panel {
	root: HTMLElement; // the answer field with its messages
	ask: HTMLElement;
	c: number;
	q: number;
	rule: Rule;
	last: boolean; // the last question of its case
	picture: SVGSVGElement | undefined;
	arrow: ArrowPicker | null;
	find: <T extends Element>(s: string) => T | null;
}

const setUp = (root: HTMLElement) => {
	const id = root.dataset.itask!;
	const count = Number(root.dataset.count);
	const pictures = [...root.querySelectorAll<SVGSVGElement>('[data-pics] > svg')];
	const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
	const nodes = [...root.querySelectorAll<HTMLElement>('.it__panel')];
	const asks = [...root.querySelectorAll<HTMLElement>('[data-ask]')];
	const captions = [...root.querySelectorAll<HTMLElement>('[data-cap]')];
	const arrows = pictures.map((p) => arrowPicker(p));
	const panels: Panel[] = nodes.map((n, i) => {
		const c = Number(n.dataset.c);
		return {
			root: n,
			ask: asks[i],
			c,
			q: Number(n.dataset.q),
			rule: JSON.parse(n.dataset.rule!),
			last: nodes[i + 1]?.dataset.c !== n.dataset.c,
			picture: pictures[c],
			arrow: arrows[c] ?? null,
			find: <T extends Element>(s: string) => n.querySelector<T>(s),
		};
	});
	const solved = load(id, count);
	let now = panels[0];
	let misses = 0;
	let clean = true; // no solution was shown in this pass through the case

	const paintDots = () => {
		dots.forEach((d, i) => {
			d.classList.toggle('is-solved', solved.has(i));
			d.setAttribute('aria-label', `Задание ${i + 1}${solved.has(i) ? ', решено' : ''}`);
			if (i === now.c) d.setAttribute('aria-current', 'step');
			else d.removeAttribute('aria-current');
		});
	};
	const setState = (state: State) => {
		const p = now.picture;
		if (!p) return;
		p.dataset.q = String(now.q);
		p.dataset.state = state;
		const shown = { ask: [''], hint: ['', '.hint'], done: ['', '.hint', '.done'] }[state].map((s) => now.q + s);
		for (const e of p.querySelectorAll<SVGElement>('[data-when]')) e.classList.toggle('is-shown', shown.includes(e.dataset.when!));
	};
	const say = (key: string | null) => {
		const box = now.find<HTMLElement>('[data-msg]')!;
		const m = key && now.find<HTMLElement>(`[data-m="${key}"]`);
		box.className = `g7__msg it__msg${m ? ` is-${m.dataset.tone}` : ''}`;
		box.innerHTML = m ? m.innerHTML : '';
	};
	const button = (name: 'solve' | 'next') => now.find<HTMLButtonElement>(`[data-${name}]`)!;

	const open = (p: Panel, focus: boolean) => {
		if (p.q === 0) clean = true;
		now = p;
		misses = 0;
		for (const x of panels)
			for (const e of [x.root, x.ask]) {
				e.classList.toggle('is-on', x === p);
				e.inert = x !== p;
			}
		p.root.classList.remove('is-locked');
		for (const s of pictures) s.classList.toggle('is-on', s === p.picture);
		for (const s of captions) s.classList.toggle('is-on', Number(s.dataset.cap) === p.c);
		const input = p.find<HTMLInputElement>('[data-input]');
		if (input) {
			input.value = '';
			input.readOnly = false;
			input.classList.remove('is-right', 'is-wrong');
		}
		for (const o of p.root.querySelectorAll('[data-opt]')) {
			o.classList.remove('is-right', 'is-wrong');
			o.removeAttribute('aria-disabled');
		}
		p.arrow?.reset(p.rule.kind === 'arrow');
		if (p.rule.kind === 'arrow') paintSet();
		for (const s of ['solve', 'next', 'end']) p.find<HTMLElement>(`[data-${s}]`)!.hidden = true;
		say(null);
		setState('ask');
		paintDots();
		if (focus) p.ask.focus({ preventScroll: true });
	};
	const openCase = (c: number, focus: boolean) => open(panels.find((p) => p.c === c && p.q === 0)!, focus);

	/** The question is over: answered (`right`) or its solution shown. */
	const finish = (right: boolean) => {
		const { rule } = now;
		if (!right) clean = false;
		now.root.classList.add('is-locked');
		const input = now.find<HTMLInputElement>('[data-input]');
		if (input && rule.kind === 'number') {
			input.readOnly = true;
			input.value = String(rule.value).replace('.', ',').replace('-', '−');
			input.classList.remove('is-wrong');
			input.classList.toggle('is-right', true);
		}
		now.root.querySelectorAll('[data-opt]').forEach((o, i) => {
			o.setAttribute('aria-disabled', 'true');
			if (rule.kind === 'option' && i === rule.right) o.classList.add('is-right');
		});
		if (rule.kind === 'arrow') now.arrow?.finish(rule);
		if (rule.kind === 'arrow') paintSet();
		if (now.last && clean) {
			solved.add(now.c);
			save(id, solved);
			paintDots();
		}
		setState('done');
		say(right ? 'why' : 'solution');
		button('solve').hidden = true;
		const next = button('next');
		const to = nextCase(now.c, count, solved);
		next.textContent = !now.last ? 'Следующий вопрос' : to < 0 ? 'Ещё раз' : to === now.c ? 'Решить ещё раз' : 'Следующее задание';
		next.classList.toggle('g7__btn--go', !now.last || to >= 0);
		next.hidden = false;
		now.find<HTMLElement>('[data-end]')!.hidden = !(now.last && to < 0);
		next.focus({ preventScroll: true });
	};
	const answer = (given: Given, option?: Element) => {
		const v = judge(now.rule, given);
		if (v.result === 'right') return finish(true);
		const input = now.find<HTMLInputElement>('[data-input]');
		if (v.result === 'wrong') {
			misses++;
			option?.classList.add('is-wrong');
			option?.setAttribute('aria-disabled', 'true');
			input?.classList.add('is-wrong');
			setState('hint');
			if (misses >= 2) button('solve').hidden = false;
		}
		const keys = [...v.keys, ...(misses >= 2 ? ['hint2'] : []), 'hint'];
		say(keys.find((k) => now.find(`[data-m="${k}"]`)) ?? null);
		if (input && document.activeElement === input) input.select();
	};
	const paintSet = () => {
		const a = now.arrow;
		const dir = a?.dir();
		now.find('[data-set-at]')!.textContent = a?.name() ?? 'не выбрана';
		now.find('[data-set-dir]')!.textContent = dir ? DIRS.find((d) => d.dir === dir)!.name : 'не выбрано';
	};

	for (const p of panels) {
		p.find('[data-form]')?.addEventListener('submit', (e) => {
			e.preventDefault();
			if (p.root.classList.contains('is-locked')) return;
			const input = p.find<HTMLInputElement>('[data-input]');
			answer(input ? { kind: 'number', text: input.value } : { kind: 'arrow', at: p.arrow!.at(), dir: p.arrow!.dir() });
		});
		p.find('[data-input]')?.addEventListener('input', (e) => (e.target as Element).classList.remove('is-wrong'));
		p.root.querySelectorAll('[data-opt]').forEach((o, index) =>
			o.addEventListener('click', () => {
				if (o.getAttribute('aria-disabled') !== 'true') answer({ kind: 'option', index }, o);
			}),
		);
		p.find('[data-solve]')!.addEventListener('click', () => finish(false));
		p.find('[data-next]')!.addEventListener('click', () => {
			if (!p.last) return open(panels[panels.indexOf(p) + 1], true);
			const to = nextCase(p.c, count, solved);
			if (to < 0) {
				solved.clear();
				save(id, solved);
			}
			openCase(Math.max(to, 0), true);
		});
	}
	for (const a of arrows)
		a?.onChange(() => {
			paintSet();
			say(null);
		});
	dots.forEach((d, i) => d.addEventListener('click', () => openCase(i, false)));
	const first = nextCase(count - 1, count, solved);
	openCase(Math.max(first, 0), false);
	root.classList.add('is-ready');
};

export const start = () => {
	for (const root of document.querySelectorAll<HTMLElement>('[data-itask]:not(.is-ready)')) setUp(root);
};
