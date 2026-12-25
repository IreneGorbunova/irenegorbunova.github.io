/**
 * The window «Справочные материалы» beside a task (RefButton.astro): a search over all tables and, below it, the tables of the task. One window a
 * page, built at the first opening; its data are /spravochnik/tablicy.json (entries.ts). It is modal, so it also opens over «Полный экран».
 */
import './table.css';
import './window.css';
import type { WindowData } from './entries';
import { find } from './search';

const LIMIT = 12; // more results than that say that the question is too wide
let data: Promise<WindowData> | undefined;
const load = (base: string) =>
	(data ??= fetch(`${base}spravochnik/tablicy.json`)
		.then((r) => (r.ok ? (r.json() as Promise<WindowData>) : Promise.reject(new Error(String(r.status)))))
		.catch((e) => {
			data = undefined; // the next opening tries again
			throw e;
		}));

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', html = '') => {
	const e = document.createElement(tag);
	if (className) e.className = className;
	if (html) e.innerHTML = html;
	return e;
};
const button = (className: string, text: string, press: () => void) => {
	const b = make('button', className);
	b.type = 'button';
	b.textContent = text;
	b.addEventListener('click', press);
	return b;
};
const part = (label: string, ...inside: Element[]) => {
	const p = make('section', 'rfw__part');
	if (label) p.append(make('p', 'rfw__label', label));
	p.append(...inside);
	return p;
};

const build = () => {
	const dialog = make('dialog', 'rfw not-content');
	dialog.setAttribute('aria-labelledby', 'rfw-title');
	dialog.innerHTML = `
		<div class="rfw__head">
			<h2 class="rfw__title" id="rfw-title">Справочные материалы</h2>
			<button type="button" class="rfw__close" aria-label="Закрыть">×</button>
			<form class="rfw__search" role="search"><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Например: молярная масса аргона" aria-label="Что найти: вещество и величина" /></form>
		</div>
		<div class="rfw__body" aria-live="polite"></div>`;
	document.body.append(dialog);
	const input = dialog.querySelector('input')!;
	const body = dialog.querySelector<HTMLElement>('.rfw__body')!;
	let shown: WindowData | undefined;
	let own: string[] = [];
	let near: string[] = [];
	let many = false; // opened from the problems of a chapter
	let base = '/';

	/** A table; the row of an entry is marked and brought into view. */
	const tableOf = (i: number, row?: string) => {
		const t = shown!.tables[i];
		const box = make('section', 'rfw-table', `<h3 class="rfw-table__title">${t.title}</h3><div class="rf-frame ${t.frame}">${t.html}</div>${t.note && `<p class="rfw-table__note">${t.note}</p>`}`);
		if (row) {
			const tr = [...box.querySelectorAll('tbody tr')].find((r) => r.querySelector('th')?.innerHTML === row);
			tr?.classList.add('is-found');
			requestAnimationFrame(() => tr?.scrollIntoView({ block: 'center' }));
		}
		return box;
	};
	const names = (list: number[]) => {
		const box = make('div', 'rfw__names');
		box.append(...list.map((i) => button('', shown!.tables[i].title, () => single(i))));
		return box;
	};
	const put = (...inside: Element[]) => {
		body.replaceChildren(...inside);
		body.scrollTop = 0;
	};
	/** One table alone, with the way back to what was there. */
	const single = (i: number, row?: string) => {
		const back = button('rfw__back', '← Назад', refresh);
		put(back, tableOf(i, row));
		back.focus({ preventScroll: true });
	};

	const start = () => {
		const at = (ids: string[]) => ids.map((id) => shown!.tables.findIndex((t) => t.id === id)).filter((i) => i >= 0);
		const [mine, chapter] = [at(own), at(near)];
		const topics = make('div', 'rfw__topics');
		for (const { id, title } of shown!.topics) {
			const box = make('details', '', `<summary>${title}</summary>`);
			box.append(names(shown!.tables.flatMap((t, i) => (t.topic === id ? [i] : []))));
			topics.append(box);
		}
		// several tables stand one under another; their names above them lead to each
		const opened = mine.map((i) => tableOf(i));
		const way = make('div', 'rfw__names');
		way.append(...mine.map((i, k) => button('', shown!.tables[i].title, () => opened[k].scrollIntoView({ behavior: 'smooth', block: 'start' }))));
		put(
			...(mine.length ? [part(many ? 'Для этих задач' : 'Для этого задания', ...(mine.length > 1 ? [way] : []), ...opened)] : []),
			...(chapter.length ? [part('Таблицы этой главы', names(chapter))] : []),
			part('Все таблицы', topics),
		);
	};
	const search = () => {
		const { entries: found, tables, near: rough } = find(shown!.entries, shown!.tables.map((t) => t.title), input.value);
		// what stands in the tables of the task comes first: «масса гелия» beside a gas is its molar mass
		const mine = (e: (typeof found)[number]) => own.includes(shown!.tables[e.t].id);
		const entries = [...found.filter(mine), ...found.filter((e) => !mine(e))];
		if (!entries.length && !tables.length) return put(make('p', 'rfw__say', 'В таблицах этого нет. Попробуйте назвать вещество или величину: «медь», «плотность».'));
		if (tables.length === 1) return put(tableOf(tables[0]));
		if (tables.length) return put(part('Выберите таблицу', names(tables)));
		const list = make('ul', 'rfw__hits');
		for (const e of entries.slice(0, LIMIT)) {
			const li = make('li', 'rfw-hit', `<span class="rfw-hit__name">${e.label}</span><span class="rfw-hit__value">${e.value}</span>`);
			li.append(button('rfw-hit__more', `Таблица «${shown!.tables[e.t].title}»`, () => single(e.t, e.r)));
			list.append(li);
		}
		const rest = [...new Set(entries.slice(LIMIT).map((e) => e.t))];
		put(...(rough ? [make('p', 'rfw__say', 'Точно такого нет. Похожее:')] : []), list, ...(rest.length ? [part('Ещё в таблицах', names(rest))] : []));
	};
	const refresh = () => {
		if (!shown) return;
		if (input.value.trim()) search();
		else start();
	};

	input.addEventListener('input', refresh);
	dialog.querySelector('form')!.addEventListener('submit', (e) => {
		e.preventDefault();
		input.blur(); // the keyboard of a phone goes away
	});
	dialog.querySelector('.rfw__close')!.addEventListener('click', () => dialog.close());
	// Esc closes the window alone, not «Полный экран» under it
	dialog.addEventListener('keydown', (e) => {
		if (e.key !== 'Escape') return;
		e.preventDefault();
		e.stopPropagation();
		dialog.close();
	});
	// a tap beside the window closes it
	dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());

	return async (from: HTMLElement) => {
		base = from.dataset.base ?? '/';
		own = from.dataset.tables?.split(' ') ?? [];
		near = from.dataset.near?.split(' ') ?? [];
		many = from.dataset.many !== undefined;
		input.value = '';
		if (!shown) put(make('p', 'rfw__say', 'Загружаем таблицы…'));
		else start();
		if (!dialog.open) dialog.showModal();
		// on a phone the keyboard would cover the table
		if (matchMedia('(hover: hover)').matches) input.focus();
		else dialog.querySelector<HTMLElement>('.rfw__close')!.focus({ preventScroll: true });
		if (shown) return;
		try {
			shown = await load(base);
			refresh();
		} catch {
			put(make('p', 'rfw__say', `Не получилось загрузить таблицы. Они есть на странице <a href="${base}uchebnik/spravochnik/" target="_blank">«Справочные материалы»</a>.`));
		}
	};
};

let show: ReturnType<typeof build> | undefined;
export const open = (from: HTMLElement) => void (show ??= build())(from);
