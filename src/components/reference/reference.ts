/**
 * «Справочные материалы» in the browser: copying a table or one number, and the search. Everything is read from the tables
 * of the page (render.ts): td[data-n] — a number, data-u on its row or on the head of its column — the unit, data-k on a
 * row — other names for the search, data-gen — a name in the genitive case.
 */
const UP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻', '+': '⁺' };
const DOWN: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const shift = (s: string, map: Record<string, string>, mark: string) => ([...s].every((c) => c in map) ? [...s].map((c) => map[c]).join('') : mark + s);
/** Text with Unicode powers and indices: «2,3·10<sup>6</sup>» → «2,3·10⁶». */
const plain = (node: Node): string => {
	if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
	const inner = [...node.childNodes].map(plain).join('');
	if (node.nodeName === 'SUP') return shift(inner, UP, '^');
	if (node.nodeName === 'SUB') return shift(inner, DOWN, '_');
	return inner;
};

/** The unit as written in the data: «м/с^2» → «м/с²». */
const unitText = (u: string) => u.replace(/\^(\{([^}]+)\}|(.))/g, (_, __, group, one) => shift(group ?? one, UP, '^'));
const headCell = (td: HTMLTableCellElement) => td.closest('table')!.tHead!.rows[0].cells[td.cellIndex];
/** One number with its unit: «8900 кг/м³»; a unit that begins with a power of ten is joined by a point. */
const numberText = (td: HTMLTableCellElement) => {
	const unit = unitText(td.parentElement!.dataset.u ?? headCell(td).dataset.u ?? '');
	return plain(td) + (unit && (unit.startsWith('10') ? '·' : unit === '°' ? '' : '\u00a0') + unit);
};

// ------------------------------------------------------------------------------------------------------------ clipboard
/** Without the Clipboard API (old browsers, pages opened over http): the «copy» event of a selection. */
const copyByEvent = (text: string, html?: string) => {
	const put = (e: ClipboardEvent) => {
		e.preventDefault();
		e.clipboardData?.setData('text/plain', text);
		if (html) e.clipboardData?.setData('text/html', html);
	};
	// Safari fires «copy» only when something is selected
	const holder = document.createElement('textarea');
	holder.value = text;
	holder.setAttribute('readonly', '');
	holder.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
	const before = document.activeElement as HTMLElement | null;
	document.body.append(holder);
	holder.select();
	document.addEventListener('copy', put, { once: true });
	const done = document.execCommand('copy');
	document.removeEventListener('copy', put);
	holder.remove();
	before?.focus({ preventScroll: true });
	return done;
};
const copy = async (text: string, html?: string) => {
	try {
		if (!html) await navigator.clipboard.writeText(text);
		else {
			const part = (type: string, s: string) => ({ [type]: new Blob([s], { type }) });
			await navigator.clipboard.write([new ClipboardItem({ ...part('text/html', html), ...part('text/plain', text) })]);
		}
		return true;
	} catch {
		return copyByEvent(text, html);
	}
};

/** A copy of the table for Word, Google Docs and Excel: only tags they know, borders written out. */
const tableForClipboard = (table: HTMLTableElement) => {
	const rows = [...table.rows].map((tr) => [...tr.cells]);
	const cell = (c: HTMLTableCellElement) => {
		const copyOf = c.cloneNode(true) as HTMLElement;
		for (const s of copyOf.querySelectorAll('span')) s.replaceWith(...s.childNodes);
		const align = c.cellIndex === 0 ? 'left' : c.classList.contains('rf-t') ? 'center' : 'right';
		const tag = c.closest('thead') ? 'th' : 'td';
		return `<${tag} style="border:1px solid #888;padding:2px 6px;text-align:${align}">${copyOf.innerHTML}</${tag}>`;
	};
	const html = `<table style="border-collapse:collapse">${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}</table>`;
	const text = rows.map((r) => r.map((c) => plain(c).replace(/\s*\n\s*/g, ' ')).join('\t')).join('\n');
	return { html, text };
};

// -------------------------------------------------------------------------------------------------------------- search
const simple = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[«»„“.,]/g, ' ').replace(/\s+/g, ' ').trim();
type Found = { label: string; open: () => void };

for (const root of document.querySelectorAll<HTMLElement>('[data-rf]')) {
	const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
	const said = $<HTMLElement>('[data-rf-said]');
	const card = $<HTMLElement>('[data-rf-card]');
	const hints = $<HTMLElement>('[data-rf-hints]');
	const none = $<HTMLElement>('[data-rf-none]');
	const form = $<HTMLFormElement>('[data-rf-search]');
	const input = form.querySelector('input')!;

	let timer = 0;
	/** «Скопировано» beside the number that was tapped. */
	const say = (near: HTMLElement, text: string) => {
		const [a, b] = [near.getBoundingClientRect(), (said.offsetParent ?? document.body).getBoundingClientRect()];
		said.textContent = text;
		const left = Math.min(Math.max(a.right - b.left - said.offsetWidth, 0), b.width - said.offsetWidth);
		said.style.left = `${left}px`;
		said.style.top = `${a.bottom - b.top + 4}px`;
		said.classList.add('is-on');
		clearTimeout(timer);
		timer = window.setTimeout(() => {
			said.classList.remove('is-on');
			said.textContent = '';
		}, 1600);
	};
	const copyNumber = async (near: HTMLElement, text: string) => say(near, (await copy(text)) ? `Скопировано: ${text}` : 'Не получилось скопировать');

	for (const button of root.querySelectorAll<HTMLButtonElement>('[data-rf-copy]')) {
		button.hidden = false;
		button.addEventListener('click', async () => {
			const { html, text } = tableForClipboard(button.closest('[data-rf-table]')!.querySelector('table')!);
			button.textContent = (await copy(text, html)) ? 'Скопировано' : 'Не получилось';
			setTimeout(() => (button.textContent = 'Скопировать'), 1600);
		});
	}

	// A number is copied by a tap or by Enter. One stop of the Tab key per table, the arrows move inside it.
	for (const table of root.querySelectorAll<HTMLTableElement>('.rf-frame table')) {
		const first = table.querySelector<HTMLElement>('td[data-n]');
		if (!first) continue;
		table.setAttribute('role', 'grid');
		first.tabIndex = 0;
		const focus = (td: HTMLElement | undefined) => {
			if (!td) return;
			table.querySelector('td[tabindex="0"]')?.setAttribute('tabindex', '-1');
			td.tabIndex = 0;
			td.focus();
		};
		table.addEventListener('click', (e) => {
			const td = (e.target as Element).closest<HTMLTableCellElement>('td[data-n]');
			// a selection made with the mouse is left alone
			if (!td || !getSelection()?.isCollapsed) return;
			void copyNumber(td, numberText(td));
		});
		table.addEventListener('keydown', (e) => {
			const td = (e.target as Element).closest<HTMLTableCellElement>('td[data-n]');
			if (!td) return;
			const tr = td.parentElement as HTMLTableRowElement;
			const inRow = [...tr.querySelectorAll<HTMLElement>('td[data-n]')];
			const inColumn = [...table.tBodies[0].rows].map((r) => r.cells[td.cellIndex]).filter((c) => c?.matches('[data-n]'));
			const step = (list: HTMLElement[], by: number) => list[list.indexOf(td) + by];
			const to: Record<string, () => HTMLElement | undefined> = {
				ArrowRight: () => step(inRow, 1),
				ArrowLeft: () => step(inRow, -1),
				ArrowDown: () => step(inColumn, 1),
				ArrowUp: () => step(inColumn, -1),
				Home: () => inColumn[0],
				End: () => inColumn.at(-1),
			};
			if (e.key in to) focus(to[e.key]());
			else if (e.key === 'Enter' || e.key === ' ') void copyNumber(td, numberText(td));
			else return;
			e.preventDefault();
		});
	}

	// The index is built at the first use of the field.
	type Index = { names: Map<string, { label: string; rows: HTMLTableRowElement[] }>; alias: Map<string, string>; tables: { words: string; label: string; id: string }[] };
	let index: Index | undefined;
	const build = (): Index => {
		const out: Index = { names: new Map(), alias: new Map(), tables: [] };
		for (const block of root.querySelectorAll<HTMLElement>('[data-rf-table]')) {
			const table = block.querySelector('table')!;
			const exam = block.closest('.rf-panel--exam')?.id;
			const title = block.querySelector('h3')!.textContent!.trim();
			const heads = [...table.tHead!.rows[0].cells].slice(1).map((h) => h.querySelector('.rf-q')?.textContent ?? '');
			out.tables.push({
				words: simple(`${title} ${heads.join(' ')}`),
				label: exam ? `${title} — ${exam === 'ege' ? 'ЕГЭ' : 'ОГЭ'}` : title,
				id: block.id,
			});
			for (const row of table.tBodies[0].rows) {
				const own = row.cells[0].firstChild?.textContent?.trim() ?? '';
				if (/^[−\d]/.test(own)) continue; // angles, temperatures, pressures, units
				const keys = row.dataset.k?.split('|') ?? [own];
				for (const key of keys) {
					const id = simple(key);
					const entry = out.names.get(id) ?? { label: key, rows: [] };
					entry.rows.push(row);
					out.names.set(id, entry);
				}
				out.alias.set(simple(own), simple(keys[0]));
			}
		}
		return out;
	};

	const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, html = '') => {
		const el = document.createElement(tag);
		el.className = className;
		el.innerHTML = html;
		return el;
	};
	/** All values of a name: the quantity (a link to its table) and the numbers, main tables first, then the exams. */
	const openCard = (label: string, rows: HTMLTableRowElement[]) => {
		card.replaceChildren();
		const top = element('div', 'rf-card__top');
		const name = element('h2', 'rf-card__name');
		name.textContent = label[0].toUpperCase() + label.slice(1);
		const close = element('button', 'rf-card__close', 'Закрыть');
		close.type = 'button';
		close.addEventListener('click', () => {
			card.hidden = true;
			input.focus();
		});
		top.append(name, close);
		card.append(top);
		for (const [exam, heading] of [['', ''], ['ege', 'ЕГЭ'], ['oge', 'ОГЭ']]) {
			const mine = rows.filter((r) => (r.closest('.rf-panel--exam')?.id ?? '') === exam);
			if (!mine.length) continue;
			if (heading) card.append(element('p', 'rf-card__group', heading));
			const list = element('dl', 'rf-card__list');
			for (const row of mine) {
				const block = row.closest<HTMLElement>('[data-rf-table]')!;
				const own = row.cells[0];
				const lines = new Map<string, HTMLElement>();
				for (const td of row.querySelectorAll<HTMLTableCellElement>('td[data-n]')) {
					const quantity = headCell(td).querySelector('.rf-q');
					const what = quantity?.innerHTML ?? '';
					let dd = lines.get(what);
					if (!dd) {
						const line = element('div', 'rf-card__row');
						const dt = document.createElement('dt');
						const link = element('a', '', what);
						(link as HTMLAnchorElement).href = `#${block.id}`;
						dt.append(link);
						if (row.hasAttribute('data-gen')) dt.append(` ${plain(own)}`);
						else if (simple(plain(own)) !== simple(label)) dt.append(` (${plain(own).replace(/[()]/g, '')})`);
						dd = document.createElement('dd');
						line.append(dt, dd);
						list.append(line);
						lines.set(what, dd);
					}
					const unit = row.querySelector('.rf-u')?.innerHTML ?? headCell(td).querySelector('.rf-u')?.innerHTML ?? '';
					const joint = unit.startsWith('10') ? '·' : unit === '°' ? '' : '&nbsp;';
					const button = element('button', 'rf-card__value', td.innerHTML + (unit && joint + unit));
					button.type = 'button';
					button.addEventListener('click', () => void copyNumber(button, numberText(td)));
					dd.append(button);
				}
			}
			card.append(list);
		}
		card.hidden = false;
	};

	/** Names and tables for a query: by the beginning of a word; else by the words of the query without their endings. */
	const find = (query: string): Found[] => {
		index ??= build();
		const { names, alias, tables } = index;
		const starts = (text: string, q: string) => ` ${text}`.includes(` ${q}`);
		const nameHits = (q: string) => {
			const hits = new Set([...names.keys()].filter((n) => starts(n, q)));
			for (const [form, key] of alias) if (starts(form, q)) hits.add(key);
			return [...hits];
		};
		const tableHits = (q: string) => tables.filter((t) => starts(t.words, q));
		let hitNames = nameHits(query);
		let hitTables = tableHits(query);
		if (!hitNames.length && !hitTables.length) {
			const stems = query.split(' ').filter((w) => w.length > 2).map((w) => ({ w, stem: w.slice(0, w.length > 5 ? -2 : w.length > 3 ? -1 : undefined) }));
			hitNames = [...new Set(stems.flatMap(({ w, stem }) => (alias.has(w) ? [alias.get(w)!] : nameHits(stem))))];
			hitTables = tables.filter((t) => stems.some(({ stem }) => stem.length > 3 && starts(t.words, stem)));
		}
		// a name that begins with a word of the query comes first, the closest one in length before the others
		const words = [query, ...query.split(' ')];
		const far = (n: string) =>
			Math.min(...words.map((w) => (n === w || alias.get(w) === n ? -1 : n.startsWith(w.slice(0, 3)) ? Math.abs(n.length - w.length) : 50)));
		hitNames.sort((a, b) => far(a) - far(b) || a.localeCompare(b));
		// «вода морская» and «морская вода» are the same rows
		const same = new Set<string>();
		const nameFound = (list: string[]): Found[] =>
			list
				.map((n) => names.get(n)!)
				.filter(({ rows }) => {
					const id = rows.map((r) => `${r.closest('[data-rf-table]')!.id}/${r.rowIndex}`).join();
					return !same.has(id) && same.add(id);
				})
				.map(({ label, rows }) => ({ label, open: () => openCard(label, rows) }));
		return [
			...nameFound(hitNames.filter((n) => far(n) < 50)),
			...hitTables.map((t) => ({
				label: t.label,
				open: () => {
					card.hidden = true;
					if (location.hash === `#${t.id}`) document.getElementById(t.id)?.scrollIntoView();
					else location.hash = t.id;
				},
			})),
			...nameFound(hitNames.filter((n) => far(n) >= 50)),
		];
	};

	let found: Found[] = [];
	const search = () => {
		const query = simple(input.value);
		found = query.length > 1 ? find(query) : [];
		hints.replaceChildren(
			...found.slice(0, 10).map((f, i) => {
				const b = element('button', i ? 'rf-hint' : 'rf-hint is-first');
				b.type = 'button';
				b.textContent = f.label;
				b.addEventListener('click', f.open);
				return b;
			}),
		);
		hints.hidden = !found.length;
		none.hidden = query.length < 2 || found.length > 0;
		none.textContent = none.hidden ? '' : `«${input.value.trim()}» в таблицах нет.`;
		if (!found.length) card.hidden = true;
	};
	input.addEventListener('input', search);
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		search();
		found[0]?.open();
	});
	// a value kept by the browser after «Back»
	if (input.value) search();
}
