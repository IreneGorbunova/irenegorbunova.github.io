// The chapter page (ChapterTools.astro): «Коротко» keeps only the definitions, the laws, the formulas and the models,
// «Конспект главы» opens the chapter's cards on one sheet.
// The chapter's own markup is not changed: the short view only marks its blocks with data attributes.

const SHORT_KEY = 'ig:short';
const html = document.documentElement;

/** Sections («## …») the short view folds whole: history, tasks, the self-check, the lunar task, derivations,
 *  applications and the other optional sections. */
const FOLD =
	/^(Кто это открыл|Лунная задача|Как пользоваться формулами|Выводим формул|Откуда берётся формула|Где это встречается|Для любознательных|Где работа|Проверьте себя|Задачи$|Решите сами|Пример задач)|( вокруг нас| в нашей жизни)$/;
/** Subsections («### …») that are worked tasks: folded whole, as those that end with <ShortFold />. */
const TASK = /^(Пример задач|Как пользоваться формулами|Как переводить|Рассчитайте сами)/;
/** A model's own subsection: with <ShortFold /> after it, its model still stays (Irina, 5 Dec 2026). */
const MODEL_HEAD = /^(Проверим на|Опыт(?![а-яё]))/i;

/** A model: a block with real controls, as for «Полный экран» (../fullscreen/fs.ts); a question with answers to choose
 *  (Choice, sorting and matching games) is not. */
const CONTROLS = 'button:not([data-again]), input, select, textarea, [role="slider"], [tabindex="0"]:not(.ig-more, [data-note])';
const QUIZ_ROOT = '[data-answer], [data-mcards], [data-gread]';
const QUIZ = '[data-vchoice], [data-ktquiz], [data-imp-q], [data-sorter], [data-match], [data-sort], [data-pathquiz], button[data-hint]';
/** A bold run-in label, not a defined term: «**Оси.**», «**Что попробовать**», «**Задача 1.**», «**Ответ:**». */
const LABEL = /^(Что попробовать|Что должно|Ответ|Решение|Возможное решение|Дано|Найти|Задача|Пример|Подсказка|Как пользоваться|Рассчитайте|Обратите внимание|Внимание|Шаг\s)/i;

/** The element of the chapter's text that holds the heading: Starlight wraps a heading together with its anchor link. */
const wrapOf = (h: Element) => h.closest('.sl-heading-wrapper') ?? h;

/** Bold words of a block that define a term or state a law (not those inside a popover, not run-in labels). */
const terms = (e: Element): HTMLElement[] =>
	[...e.querySelectorAll<HTMLElement>('strong')].filter((s) => {
		if (s.closest('[data-more], details, .katex')) return false;
		const t = s.textContent?.trim() ?? '';
		if (!t || LABEL.test(t)) return false;
		const block = s.closest('p, li') ?? e;
		const before = block.textContent?.slice(0, Math.max(0, block.textContent.indexOf(t))).trim() ?? '';
		// a few bold words at the very start that end with a full stop, or a short bold line, are a label;
		// a whole bold sentence is a law
		const short = t.split(/\s+/).length <= 4;
		if (short && !before && /[.?!…]$/.test(t)) return false;
		if (short && block.textContent?.trim() === t) return false;
		return true;
	});

const isFormula = (e: Element) => e.matches('.ig-formula, .katex-display, .math-display') || (e.matches('p') && !!e.querySelector('.katex-display'));
const isModel = (e: Element) =>
	!e.matches('.intro, .derivation, p, ul, ol, details, blockquote, table, aside') && !e.matches(`${QUIZ_ROOT}, ${QUIZ}`) && !e.querySelector(QUIZ) && !!e.querySelector(CONTROLS);

export const start = () => {
	const card = document.querySelector<HTMLElement>('[data-ctools]');
	const content = document.querySelector<HTMLElement>('.sl-markdown-content');
	if (!card || !content) return;

	// --- what the short view keeps --------------------------------------------------------------------
	// The text is cut into pieces at its headings («## …», «### …»). In a topic section a piece keeps its definitions
	// and laws (a paragraph with a bold term), its formulas with the lines that explain them (the line before that ends
	// with a colon, the line after that begins with «где …» or «Здесь …»),
	// the cards of the chapter and its models; everything else hides: plain text, pictures, examples, lists, worked
	// tasks, «Что попробовать». The optional sections and the tasks hide whole. A piece with hidden parts gets
	// «Развернуть» at its heading, which shows the whole piece.
	interface Fold {
		host: HTMLElement;
		parts: HTMLElement[];
		open: (on: boolean) => void;
	}
	const folds: Fold[] = [];
	const isPart = (e: Element): e is HTMLElement =>
		e instanceof HTMLElement && !e.matches('script, style, template, .igf-bar, [data-igs-end], .igs-introbar');
	const keep = (e: HTMLElement, why: string) => (e.dataset.igsKeep = why);
	/** Makes the fold of one piece: a button after its heading, or a bar of its own for the opening of the chapter. */
	const fold = (w: HTMLElement | null, parts: HTMLElement[], whole: boolean) => {
		if (!parts.length) return;
		for (const p of parts) p.dataset.igsFold = '';
		const b = document.createElement('button');
		b.type = 'button';
		b.className = 'igs-toggle';
		let bar = w;
		if (!bar) {
			// the opening of the chapter, before the first «## …»: a small bar in its place
			bar = document.createElement('p');
			bar.className = 'igs-introbar not-content';
			bar.textContent = 'Вступление';
			parts[0].before(bar);
		}
		const host = bar;
		host.dataset.igsHead = whole ? 'whole' : 'part';
		const open = (on: boolean) => {
			b.textContent = on ? 'Свернуть' : 'Развернуть';
			b.setAttribute('aria-expanded', String(on));
			host.toggleAttribute('data-igs-open', on);
			for (const p of parts) p.toggleAttribute('data-igs-open', on);
		};
		open(false);
		b.addEventListener('click', () => open(!host.hasAttribute('data-igs-open')));
		host.append(b);
		folds.push({ host, parts, open });
	};

	interface Piece {
		w: HTMLElement | null; // the heading's wrapper, null for the opening
		level: number;
		title: string;
		hide: HTMLElement[];
		shown: number;
		all: boolean; // the piece hides whole
		sub: Piece[]; // the «### …» pieces of a «## …» section
	}
	const pieces: Piece[] = [];
	let h2: Piece | null = null;
	let cur: Piece = { w: null, level: 1, title: '', hide: [], shown: 0, all: false, sub: [] };
	pieces.push(cur);
	let prev: HTMLElement | null = null; // the block before, to find the line that explains a formula
	const kids = [...content.children];
	// the subsections that a <ShortFold /> closes: from the heading down to the mark
	const marked = new Set<Element>();
	for (const mark of content.querySelectorAll(':scope > [data-igs-end]')) {
		let e = mark.previousElementSibling;
		while (e && !e.matches('.sl-heading-wrapper, h2, h3, h4')) e = e.previousElementSibling;
		if (e) marked.add(wrapOf(e));
	}
	for (const e of kids) {
		const h = e.matches('.sl-heading-wrapper') ? e.querySelector('h2, h3') : e.matches('h2, h3') ? e : null;
		if (h) {
			const level = h.tagName === 'H2' ? 2 : 3;
			const title = h.textContent?.trim() ?? '';
			const w = wrapOf(h) as HTMLElement;
			const inFold = level === 3 && h2?.all;
			const all = level === 2 ? FOLD.test(title) : !!inFold || TASK.test(title) || (marked.has(w) && !MODEL_HEAD.test(title));
			if (level === 3 && inFold) h2!.hide.push(w);
			cur = { w, level, title, hide: [], shown: 0, all, sub: [] };
			if (level === 3 && inFold) cur = h2!;
			else {
				pieces.push(cur);
				if (level === 3) h2?.sub.push(cur);
			}
			if (level === 2) h2 = cur;
			prev = null;
			continue;
		}
		if (e.matches('[data-igs-end]')) {
			// after the mark the text goes on in its «## …» section
			if (h2 && cur !== h2) cur = h2;
			prev = null;
			continue;
		}
		if (!isPart(e)) continue;
		let why = '';
		if (e.matches('.kf')) why = 'cards';
		// the opening of the chapter (scenes and examples from everyday life) keeps only the cards
		else if (!cur.all && cur.w) {
			if (isFormula(e)) why = 'formula';
			else if (isModel(e)) why = 'model';
			else if (e.matches('p, ul, ol, blockquote') && terms(e).length) why = 'term';
			// the unit of a quantity («Единица силы тока — ампер: …») is part of its definition
			else if (e.matches('p') && /^Единица\s/.test(e.textContent?.trim() ?? '')) why = 'term';
			// a «:::note[…]» box holds a law or a definition («Закон сохранения и превращения энергии», «Аморфные тела»)
			else if (e.matches('aside.starlight-aside--note')) why = 'term';
			else if (e.matches('p') && prev?.dataset.igsKeep === 'formula' && /^(где|здесь)(?![а-яё])/i.test(e.textContent?.trim() ?? '')) why = 'formula';
		}
		if (why && e.matches('ul, ol') && why === 'term') {
			// a list keeps only its items with a term
			keep(e as HTMLElement, why);
			for (const li of e.children) if (li instanceof HTMLElement && !terms(li).length) cur.hide.push(li);
			cur.shown++;
		} else if (why) {
			keep(e as HTMLElement, why);
			cur.shown++;
			// the line that leads to a formula («…, в проекциях на ось Ox:») is its explanation and stays with it
			if (why === 'formula' && prev?.matches('p') && !prev.dataset.igsKeep && /:\s*$/.test(prev.textContent ?? '')) {
				const i = cur.hide.indexOf(prev);
				if (i >= 0) {
					cur.hide.splice(i, 1);
					keep(prev, 'formula');
				}
			}
		} else cur.hide.push(e as HTMLElement);
		prev = e as HTMLElement;
	}
	// a heading turns grey only when nothing under it stays, its subsections included
	for (const p of pieces) fold(p.w, p.hide, p.all || !(p.shown + p.sub.reduce((n, q) => n + q.shown, 0)));
	content.dataset.igsReady = '';

	// a link to a place inside a fold, or to the heading of a folded piece, opens the fold
	const reveal = () => {
		const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
		const f = target && folds.find((x) => x.host.contains(target) || x.parts.some((p) => p.contains(target)));
		if (f && target) {
			f.open(true);
			target.scrollIntoView();
		}
	};
	addEventListener('hashchange', reveal);
	reveal();

	// --- «Полностью / Коротко» ----------------------------------------------------------------------
	const note = card.querySelector<HTMLElement>('[data-short-note]');
	const paintView = () => {
		const short = html.dataset.igShort === '1';
		for (const b of card.querySelectorAll<HTMLElement>('[data-view]')) b.setAttribute('aria-pressed', String((b.dataset.view === 'short') === short));
		if (note) note.hidden = !short;
	};
	for (const b of card.querySelectorAll<HTMLElement>('[data-view]')) {
		b.addEventListener('click', () => {
			const short = b.dataset.view === 'short';
			if (short) html.dataset.igShort = '1';
			else delete html.dataset.igShort;
			try {
				if (short) localStorage.setItem(SHORT_KEY, '1');
				else localStorage.removeItem(SHORT_KEY);
			} catch {}
			paintView();
		});
	}
	paintView();

	// --- «Конспект главы» ---------------------------------------------------------------------------
	const dlg = card.querySelector<HTMLDialogElement>('[data-konspekt]');
	if (dlg) {
		// the sheet lives next to the page, not inside it: a print then shows the sheet alone
		document.body.append(dlg);
		card.querySelector('[data-konspekt-open]')?.addEventListener('click', () => dlg.showModal());
		dlg.querySelector('[data-konspekt-close]')?.addEventListener('click', () => dlg.close());
		dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
		// printing: only the sheet, on white (the light theme for the time of the print)
		let theme0: string | undefined;
		addEventListener('beforeprint', () => {
			if (!dlg.open) return;
			theme0 = html.dataset.theme;
			html.dataset.theme = 'light';
			html.classList.add('ig-print-konspekt');
		});
		addEventListener('afterprint', () => {
			if (!html.classList.contains('ig-print-konspekt')) return;
			html.classList.remove('ig-print-konspekt');
			if (theme0 === undefined) delete html.dataset.theme;
			else html.dataset.theme = theme0;
		});
		dlg.querySelector('[data-konspekt-print]')?.addEventListener('click', () => window.print());
	}
};
