/** Things put in order or marked: the objects of a drawing (Item.astro) or the cards of the answer field. */
import { onPress, type Tool } from './tool';

export const itemTool = (items: (HTMLElement | SVGElement)[]): Tool => {
	let kind: 'order' | 'pick' = 'pick';
	let ids: string[] = []; // in the order of the taps
	let single = false; // one thing to mark: another tap moves the mark
	let locked = true;
	let changed = () => {};
	const paint = () => {
		for (const e of items) {
			const i = ids.indexOf(e.dataset.item!);
			e.setAttribute('aria-pressed', String(i >= 0));
			e.querySelector('[data-badge]')!.textContent = i < 0 ? '' : kind === 'order' ? String(i + 1) : '✓';
			if (kind === 'order') e.setAttribute('aria-label', `${e.dataset.name}${i < 0 ? '' : `, номер ${i + 1}`}`);
		}
	};
	for (const e of items)
		onPress(e, () => {
			if (locked) return;
			const id = e.dataset.item!;
			ids = ids.includes(id) ? ids.filter((x) => x !== id) : single ? [id] : [...ids, id];
			paint();
			changed();
		});
	return {
		given: () => ({ kind, ids }),
		says: () => ({ count: kind === 'order' ? `${ids.length} из ${items.length}` : String(ids.length) }),
		reset: (rule) => {
			const active = rule !== null;
			if (rule?.kind === 'order' || rule?.kind === 'pick') kind = rule.kind;
			single = rule?.kind === 'pick' && rule.exact && rule.right.length === 1;
			ids = [];
			locked = !active;
			for (const e of items) {
				e.classList.remove('is-right');
				e.classList.toggle('is-live', active);
				e.tabIndex = active ? 0 : -1;
			}
			paint();
		},
		finish: (r) => {
			if (r.kind !== 'order' && r.kind !== 'pick') return;
			ids = [...r.right];
			locked = true;
			for (const e of items) {
				e.classList.toggle('is-right', ids.includes(e.dataset.item!));
				e.classList.remove('is-live');
				e.tabIndex = -1;
			}
			paint();
		},
		onChange: (f) => (changed = f),
	};
};
