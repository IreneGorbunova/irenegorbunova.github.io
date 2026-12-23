/**
 * The interactive tasks in the browser: one loop over the frames of the page (Itask.astro). The rules (what is right, which
 * hint fits, which case comes next) are in spec.ts; what is set by hand in the picture or on cards is a tool (tool.ts).
 */
import { arrowTool } from './arrow';
import { itemTool } from './items';
import { judge, nextCase, shows, type Given, type Rule, type State } from './spec';
import type { Tool } from './tool';
import { turnTool } from './turn';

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

interface Panel {
	root: HTMLElement; // the answer field with its messages
	ask: HTMLElement;
	c: number;
	q: number;
	rule: Rule;
	last: boolean; // the last question of its case
	picture: SVGSVGElement | undefined;
	tool: Tool | null;
	find: <T extends Element>(s: string) => T | null;
}

/** The tool of a question: its parts are the cards of the answer field, or the parts of the picture that show in this question. */
const toolOf = (rule: Rule, answer: HTMLElement, picture: SVGSVGElement | undefined, q: number): Tool | null => {
	if (rule.kind === 'number' || rule.kind === 'option') return null;
	const cards = [...answer.querySelectorAll<HTMLElement>('[data-item]')];
	if (cards.length) return itemTool(cards);
	const parts = (s: string) => [...(picture?.querySelectorAll<SVGGElement>(s) ?? [])].filter((e) => shows(e.closest<SVGElement>('[data-when]')?.dataset.when ?? String(q), q, 'ask'));
	if (rule.kind === 'order' || rule.kind === 'pick') return itemTool(parts('[data-item]'));
	return rule.kind === 'turn' ? turnTool(picture!, parts('[data-turn]')[0]) : arrowTool(picture!, parts('[data-arrow]')[0]);
};

const setUp = (root: HTMLElement) => {
	const id = root.dataset.itask!;
	const count = Number(root.dataset.count);
	const pictures = [...root.querySelectorAll<SVGSVGElement>('[data-pics] > svg')];
	const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
	const nodes = [...root.querySelectorAll<HTMLElement>('.it__panel')];
	const asks = [...root.querySelectorAll<HTMLElement>('[data-ask]')];
	const captions = [...root.querySelectorAll<HTMLElement>('[data-cap]')];
	const panels: Panel[] = nodes.map((n, i) => {
		const [c, q] = [Number(n.dataset.c), Number(n.dataset.q)];
		const rule: Rule = JSON.parse(n.dataset.rule!);
		return {
			root: n,
			ask: asks[i],
			c,
			q,
			rule,
			last: nodes[i + 1]?.dataset.c !== n.dataset.c,
			picture: pictures[c],
			tool: toolOf(rule, n, pictures[c], q),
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
		for (const e of p.querySelectorAll<SVGElement>('[data-when]')) e.classList.toggle('is-shown', shows(e.dataset.when!, now.q, state));
	};
	let said: string | null = null;
	const say = (key: string | null) => {
		said = key;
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
		for (const x of panels) x.tool?.reset(null);
		p.tool?.reset(p.rule);
		paintSet();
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
		now.tool?.finish(rule);
		paintSet();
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
		// the wrong one of close points: all of them are shown again, then the hint
		if (v.result === 'wrong' && v.keys[0]?.startsWith('point:')) now.tool?.clear?.();
		if (v.result === 'wrong') {
			misses++;
			option?.classList.add('is-wrong');
			option?.setAttribute('aria-disabled', 'true');
			input?.classList.add('is-wrong');
			setState('hint');
			if (misses >= 2) button('solve').hidden = false;
		}
		// a mistake has its own hint; made once more, it gets the common one
		const common = [...(misses >= 2 ? ['hint2'] : []), 'hint'];
		const own = v.keys.filter((k) => k !== said || v.result !== 'wrong');
		say([...own, ...common, ...v.keys].find((k) => now.find(`[data-m="${k}"]`)) ?? null);
		if (input && document.activeElement === input) input.select();
	};
	const paintSet = () => {
		for (const [place, text] of Object.entries(now.tool?.says() ?? {})) {
			const e = now.find(`[data-set="${place}"]`);
			if (e) e.textContent = text;
		}
		const again = now.find<HTMLElement>('[data-again]');
		const given = now.tool?.given();
		if (again) {
			again.hidden = !now.tool?.clear;
			again.classList.toggle('is-idle', given?.kind !== 'arrow' || !given.at);
		}
	};

	for (const p of panels) {
		p.find('[data-form]')?.addEventListener('submit', (e) => {
			e.preventDefault();
			if (p.root.classList.contains('is-locked')) return;
			const input = p.find<HTMLInputElement>('[data-input]');
			answer(input ? { kind: 'number', text: input.value } : p.tool!.given());
		});
		p.find('[data-input]')?.addEventListener('input', (e) => (e.target as Element).classList.remove('is-wrong'));
		p.root.querySelectorAll('[data-opt]').forEach((o, index) =>
			o.addEventListener('click', () => {
				if (o.getAttribute('aria-disabled') !== 'true') answer({ kind: 'option', index }, o);
			}),
		);
		p.find('[data-again]')?.addEventListener('click', () => p.tool!.clear!());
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
	for (const p of panels)
		p.tool?.onChange(() => {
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
