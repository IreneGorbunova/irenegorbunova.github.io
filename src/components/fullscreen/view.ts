// «Полный экран»: one model of the page on the whole screen, for a projector, an interactive board or a phone
// turned on its side.
// The model's own root element is moved into the view (the same live node: it keeps its state and scripts) and put
// back on closing. The view uses the whole screen: the drawing stands large on the left with everything else beside it
// (split.ts), or the model's blocks (picture, controls, readings, caption) flow into one, two or three columns; the
// layout with the largest drawing and a text of a readable size is chosen (fit below). The result is scaled with a CSS
// transform, which the models' pointer maths (getScreenCTM, getBoundingClientRect) already follows. A model that grows
// while it is used (a table gets its next row) keeps the size of its drawing. Fullscreen API where it exists (on the
// whole document, so a note's popover still shows), a fixed view otherwise.

import { bodyOf, copyOf, tasksOf } from './extract';
import { drawings, dress, finer, partsOf, splitter, textWorth, type Parts, type SplitSize } from './split';

const THEME_KEY = 'ig:teach-theme';
const ZOOM_STEP = 1.15;
/** widths of one column, in the model's own pixels: around the width the models were drawn for (the page column) */
const COL_W = [560, 600, 640, 700, 760];
/** a model that keeps its own layout and is marked fs2--wide (fs.css) may also be laid out wider than the page column */
const WIDE_W = [840, 920, 1000, 1080, 1160, 1240, 1320];
const COL_GAP = 20;
/** below this scale a model is too small to read: it is shown larger and scrolls instead */
const MIN_SCALE = 0.7;
const MAX_SCALE = 3;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] => {
	const e = document.createElement(tag);
	if (cls) e.className = cls;
	if (html) e.innerHTML = html;
	return e;
};

const ICON = {
	sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
	moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
	close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
	minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
	plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>',
};

interface Layout {
	cols: number;
	w: number;
	h: number;
	s: number;
	/** the tall wrappers of the model are dissolved into the columns */
	unwrap: boolean;
	/** too tall for the screen at a readable size: shown larger, the view scrolls */
	scroll?: boolean;
	/** the drawing apart from the rest (split.ts) */
	split?: SplitSize;
	parts?: Parts;
	/** the size of the drawing on the screen, weighed with the size of the text */
	worth: number;
}

let open = false;

export const present = (fig: HTMLElement, name: string, trigger: HTMLElement | null) => {
	if (open) return;
	open = true;
	const html = document.documentElement;
	const { tasks, answers } = tasksOf(fig);

	// --- remember the page as it is -----------------------------------------------------------------
	const scrollX = window.scrollX;
	const scrollY = window.scrollY;
	const theme0 = html.dataset.theme;
	const marker = document.createComment('igf: model on the whole screen');
	const spacer = el('div');
	spacer.style.height = `${fig.offsetHeight}px`;
	spacer.setAttribute('aria-hidden', 'true');
	fig.before(marker, spacer);

	// --- the view -----------------------------------------------------------------------------------
	const view = el('div', 'igf-view');
	view.dataset.pagefindIgnore = '';
	view.dataset.igf = '';
	view.setAttribute('role', 'dialog');
	view.setAttribute('aria-modal', 'true');
	view.setAttribute('aria-label', `Полный экран: ${name}`);

	const bar = el('div', 'igf-view__bar');
	const title = el('p', 'igf-view__title');
	title.textContent = name;
	const tools = el('div', 'igf-view__tools');
	const btn = (label: string, cls = '', aria = '') => {
		const b = el('button', `igf-btn ${cls}`, label);
		b.type = 'button';
		if (aria) b.setAttribute('aria-label', aria);
		return b;
	};
	const bTasks = btn('Задания');
	const bAnswers = btn('Ответы');
	const bMinus = btn(ICON.minus, 'igf-btn--icon', 'Мельче');
	const bPlus = btn(ICON.plus, 'igf-btn--icon', 'Крупнее');
	const bTheme = btn('', 'igf-btn--theme');
	const bClose = btn(`${ICON.close}<span>Закрыть</span>`, 'igf-btn--close', 'Закрыть');
	bTasks.setAttribute('aria-pressed', 'false');
	bAnswers.setAttribute('aria-pressed', 'false');
	if (!tasks) {
		bTasks.hidden = true;
		bAnswers.hidden = true;
	}
	// a task outside the common frame has «Справочные материалы» in its bar (fs.ts): here it stands among the tools
	const refs = trigger?.parentElement?.querySelector('[data-rfb]')?.cloneNode(true);
	tools.append(...(refs ? [refs] : []), bTasks, bAnswers, bMinus, bPlus, bTheme, bClose);
	bar.append(title, tools);

	const body = el('div', 'igf-view__body');
	const stage = el('div', 'igf-view__stage');
	const sizer = el('div', 'igf-view__sizer');
	const holder = el('div', 'sl-markdown-content igf-view__holder');
	sizer.append(holder);
	stage.append(sizer);
	body.append(stage);

	const side = el('aside', 'igf-view__side');
	side.hidden = true;
	side.setAttribute('aria-label', 'Задания к модели');
	const ansBox = el('div', 'igf-view__answers');
	if (tasks) {
		const box = el('div', 'igf-view__tasks');
		const h = el('p', 'igf-view__h');
		h.textContent = 'Что попробовать';
		box.append(h, copyOf(tasks));
		side.append(box);
		if (answers) {
			const ha = el('p', 'igf-view__h');
			ha.textContent = 'Что должно было получиться';
			ansBox.append(ha, bodyOf(answers));
			ansBox.hidden = true;
			side.append(ansBox);
		} else bAnswers.hidden = true;
	}
	body.append(side);
	view.append(bar, body);

	// --- theme --------------------------------------------------------------------------------------
	const paintTheme = () => {
		const light = html.dataset.theme === 'light';
		bTheme.innerHTML = `${light ? ICON.moon : ICON.sun}<span>${light ? 'Тёмная' : 'Светлая'}</span>`;
		bTheme.setAttribute('aria-label', light ? 'Тёмная тема' : 'Светлая тема');
	};
	try {
		const t = localStorage.getItem(THEME_KEY);
		if (t === 'light' || t === 'dark') html.dataset.theme = t;
	} catch {}
	paintTheme();
	bTheme.addEventListener('click', () => {
		const t = html.dataset.theme === 'light' ? 'dark' : 'light';
		html.dataset.theme = t;
		try {
			localStorage.setItem(THEME_KEY, t);
		} catch {}
		paintTheme();
	});

	// --- size ---------------------------------------------------------------------------------------
	// The model's blocks flow into `cols` columns of the figure (CSS columns, the blocks never break), the holder is
	// `w` wide and `h` high in the model's own pixels and is shown at the scale `s`.
	const pageWidth = fig.offsetWidth;
	let zoom = 1;
	let cur: Layout | null = null;
	let parts: Parts | null = null;
	let split: ReturnType<typeof splitter> | null = null;
	const colsFree = getComputedStyle(fig).display === 'block'; // a figure that is a grid or a flex box keeps its own layout
	const wide = !colsFree && fig.classList.contains('fs2--wide');
	// A tall wrapper that only stacks several blocks (the panel of a tab, a grid of views) would stay in one column:
	// it is dissolved (display: contents), so its blocks flow into the columns themselves. Only a plain wrapper: no
	// background, border or positioning of its own. A hidden twin (the panel of another tab) is dissolved with it.
	const unwrapped: HTMLElement[] = [];
	if (colsFree) {
		const shown = (e: Element) => (e as HTMLElement).offsetHeight > 0;
		for (const d of [...fig.children] as HTMLElement[]) {
			if (!shown(d) || d.matches('svg, canvas, table, ul, ol, dl, p, figcaption, label, button, details')) continue;
			const cs = getComputedStyle(d);
			const plain =
				cs.position === 'static' &&
				cs.backgroundColor === 'rgba(0, 0, 0, 0)' &&
				cs.borderTopWidth === '0px' &&
				cs.overflow === 'visible' &&
				cs.transform === 'none';
			const kids = ([...d.children] as HTMLElement[]).filter((k) => shown(k) && k.offsetHeight >= 48);
			const rows = new Set(kids.map((k) => k.offsetTop)).size;
			if (!plain || d.offsetHeight < 520 || rows < 2) continue;
			const gap = parseFloat(cs.rowGap);
			const twins = ([...fig.children] as HTMLElement[]).filter((x) => x === d || (!shown(x) && x.tagName === d.tagName && x.className === d.className));
			for (const t of twins) {
				if (gap > 0) t.style.setProperty('--igf-gap', `${gap}px`);
				unwrapped.push(t);
			}
		}
	}
	const setUnwrap = (on: boolean) => {
		for (const t of unwrapped) t.classList.toggle('igf-unwrap', on);
	};
	const setCols = (n: number) => {
		fig.style.columnCount = n > 1 ? String(n) : '';
		fig.style.columnGap = n > 1 ? `${COL_GAP}px` : '';
		fig.classList.toggle('igf-cols', n > 1);
	};
	const setParts = (p: Parts | null) => {
		if (parts) dress(fig, parts, false);
		parts = p;
		split = p && splitter(fig, holder, p);
	};
	// The drawing on the left with one or two columns beside it, or on top with the columns under it. A model that has its own layout for the
	// view (fs2, fs.css) keeps it.
	type Way = [parts: Parts, kind: 'side' | 'top', cols: number, row: boolean];
	let ways: Way[] = [];
	/** Finds the ways for the present state of the model; it takes the look that it has on the page for that. */
	const findWays = () => {
		if (!colsFree) return;
		setParts(null);
		setUnwrap(false);
		setCols(1);
		holder.style.transform = '';
		holder.style.width = `${pageWidth}px`;
		ways = partsOf(fig).flatMap((p): Way[] => {
			const f = finer(p);
			const several: Way[] = p.pics.length > 1 ? [[p, 'side', 1, false], [f, 'side', 2, false]] : [];
			return [...several, [p, 'side', 1, true], [f, 'side', 2, true], [f, 'top', 0, true]];
		});
	};
	const measure = (cols: number, w: number, unwrap: boolean): Layout => {
		setUnwrap(unwrap);
		setCols(cols);
		holder.style.width = `${w}px`;
		return { cols, w, h: holder.offsetHeight, s: 1, unwrap, worth: 0 };
	};
	const room = () => {
		const cs = getComputedStyle(stage);
		const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
		const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
		const stacked = view.classList.contains('is-stacked');
		return {
			w: stage.clientWidth - padX,
			h: (stacked ? window.innerHeight - bar.offsetHeight : stage.clientHeight) - padY,
		};
	};
	const apply = (l: Layout) => {
		cur = l;
		if (l.split) {
			if (parts !== l.parts) setParts(l.parts!);
			for (const e of l.parts!.pics) ro.observe(e); // they stand apart from the rest: the holder does not grow with them
			split!.lay(l.split, room().h / l.s);
			l.w = holder.offsetWidth;
			l.h = holder.offsetHeight;
		} else {
			setUnwrap(l.unwrap);
			setCols(l.cols);
			holder.style.width = `${l.w}px`;
		}
		const s = Math.min(l.s * zoom, MAX_SCALE * 1.5);
		holder.style.transform = Math.abs(s - 1) < 0.004 ? '' : `scale(${s})`;
		sizer.style.width = `${l.w * s}px`;
		sizer.style.height = `${l.h * s}px`;
	};
	/** The model's blocks in one, two or three columns, the drawing among them. */
	const columns = (availW: number, availH: number, ref: number): Layout[] => {
		const cand: Layout[] = [];
		const maxCols = colsFree ? 3 : 1;
		const widths = availW < 560 ? [Math.floor(availW)] : wide ? [...COL_W, ...WIDE_W] : COL_W;
		for (const unwrap of unwrapped.length ? [false, true] : [false]) {
			for (let cols = unwrap ? 2 : 1; cols <= maxCols; cols++) {
				// one column may be as wide as the screen: pictures that stand in a row
				for (const cw of cols === 1 && colsFree && availW >= 560 ? [...COL_W, ...WIDE_W] : widths) {
					const l = measure(cols, cols * cw + (cols - 1) * COL_GAP, unwrap);
					l.s = Math.min(availW / l.w, availH / l.h, MAX_SCALE);
					const pics = drawings(fig).reduce((t, e) => t + e.getBoundingClientRect().width * e.getBoundingClientRect().height, 0);
					// a model without a drawing: the share of the screen it covers
					cand.push({ ...l, worth: (pics || l.w * l.h) * l.s * l.s * textWorth(l.s, ref) });
				}
			}
		}
		return cand;
	};
	/** The drawing on the left or on top, large, and the rest beside or under it. */
	const apart = (availW: number, availH: number, ref: number, floor: number): Layout | null => {
		setUnwrap(false);
		setCols(1);
		const scales = Array.from({ length: 16 }, (_, i) => ref * 1.3 * 0.95 ** i).filter((s) => s >= floor);
		let own: SplitSize | null = null;
		let mine: Parts | null = null;
		for (const [p, kind, cols, row] of ways) {
			setParts(p);
			if (!split!.alike) continue;
			const l = kind === 'side' ? split!.side(availW, availH, scales, ref, cols, row) : split!.top(availW, availH, scales, ref);
			if (l && (!own || l.worth > own.worth)) [own, mine] = [l, p];
		}
		setParts(null);
		return own && { cols: 1, unwrap: false, w: 0, h: 0, s: own.s, split: own, parts: mine!, worth: own.worth };
	};
	/** The scale at which the text of a model suits a room of this size. */
	const readable = (availW: number, availH: number) => Math.max(0.9, Math.min(availW / 1240, availH / 640));
	/** The layout with the largest drawing at a readable size of the text, without scrolling. */
	const search = (): Layout | null => {
		const { w: availW, h: availH } = room();
		if (availW <= 0 || availH <= 0) return null;
		// everything is measured at the model's own size
		holder.style.transform = '';
		setParts(null);
		const phone = availW < 560;
		const minS = phone ? 1 : MIN_SCALE;
		const ref = readable(availW, availH);
		const own = phone || !ways.length ? null : (apart(availW, availH, ref, 0.92 * Math.min(1, ref)) ?? apart(availW, availH, ref, MIN_SCALE));
		// the drawing takes a good part of the screen: columns would not make it larger
		if (own && own.worth > 0.33 * availW * availH) return own;
		const cand = columns(availW, availH, ref);
		const best = [...cand.filter((l) => l.s >= minS), ...(own ? [own] : [])].sort((a, b) => b.worth - a.worth)[0];
		if (best) return best;
		// nothing fits at a readable size: the model takes the width of the screen (never above its own size; on a
		// phone held upright that is the model exactly as on the page) in the layout that needs the least
		// scrolling, and the view scrolls
		for (const l of cand) l.s = Math.max(minS, Math.min(availW / l.w, 1));
		const fits = cand.filter((l) => l.w * l.s <= availW + 1);
		const least = (fits.length ? fits : cand).sort((a, b) => a.h * a.s - b.h * b.s || b.s - a.s)[0];
		return { ...least, scroll: true };
	};
	/** Lays the view out: the tasks (when shown) go to the side or below the model, whichever leaves the drawing larger. */
	const fit = () => {
		const upright = window.innerWidth < 760 && window.innerWidth < window.innerHeight;
		view.classList.toggle('is-stacked', upright && !side.hidden);
		view.classList.remove('is-below');
		findWays();
		let best = search();
		if (!side.hidden && !upright && best) {
			const beside = best.scroll ? 0 : best.worth;
			view.classList.add('is-below');
			best = search();
			if (!best || best.scroll || best.worth <= beside * 1.08) {
				view.classList.remove('is-below');
				best = search();
			}
		}
		if (best) apply(best);
	};
	/** The model changed its own height (a panel opened, a table grew). Its drawing keeps the size it has on the screen, the text gets smaller and
	    does not grow back. Only when that is not enough the drawing gets smaller too. */
	const refit = () => {
		if (!cur) return;
		const { w: availW, h: availH } = room();
		if (cur.split && split) {
			if (!split.valid()) return fit(); // the model shows another drawing now
			if (!split.moved() && holder.offsetHeight * cur.s <= availH + 2) return;
			holder.style.transform = ''; // measured at the model's own size
			for (let s = cur.s; s >= 0.8 * Math.min(1, readable(availW, availH)); s *= 0.96) {
				const next = split.at(cur.split, s);
				if (split.fits(next, availH)) return apply({ ...cur, s, split: next });
			}
			return fit();
		}
		const h = holder.offsetHeight;
		if (Math.abs(h - cur.h) < 1) return;
		if (cur.scroll) return apply({ ...cur, h });
		const phone = availW < 560;
		const min = 0.8 * Math.min(1, readable(availW, availH));
		// wider in its own pixels and shown smaller: the text gets smaller, what is as wide as the model or its column does not
		for (let s = cur.s; !phone && s >= min; s *= 0.97) {
			const w = (cur.w * cur.s) / s;
			holder.style.width = `${w}px`;
			if (holder.offsetHeight * s <= availH + 1) return apply({ ...cur, w, h: holder.offsetHeight, s });
		}
		holder.style.width = `${cur.w}px`;
		const fitted = Math.min(availW / cur.w, availH / h, cur.s);
		if (fitted >= (phone ? 1 : MIN_SCALE)) apply({ ...cur, h, s: fitted });
		else fit();
	};
	const ro = new ResizeObserver(() => refit());

	// --- open ---------------------------------------------------------------------------------------
	holder.style.width = `${pageWidth}px`; // as on the page until it is laid out
	holder.append(fig);
	document.body.append(view);
	let fs = false;
	let shown = false;
	const show = () => {
		if (shown || !open) return;
		shown = true;
		fit();
		stage.style.visibility = '';
		ro.observe(holder);
	};
	if (document.fullscreenEnabled && html.requestFullscreen) {
		// the model is laid out once, when the window has taken the whole screen
		stage.style.visibility = 'hidden';
		html.requestFullscreen({ navigationUI: 'hide' }).then(
			() => {
				fs = true;
				requestAnimationFrame(show);
			},
			show,
		);
		setTimeout(show, 700);
	} else show();
	bClose.focus({ preventScroll: true });

	const toggle = (b: HTMLButtonElement, on: boolean) => b.setAttribute('aria-pressed', String(on));
	bTasks.addEventListener('click', () => {
		side.hidden = !side.hidden;
		toggle(bTasks, !side.hidden);
		if (side.hidden) {
			ansBox.hidden = true;
			toggle(bAnswers, false);
		}
		fit();
	});
	bAnswers.addEventListener('click', () => {
		const show = ansBox.hidden;
		ansBox.hidden = !show;
		if (show) side.hidden = false;
		toggle(bAnswers, show);
		toggle(bTasks, !side.hidden);
		fit();
		if (show) ansBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	});
	bPlus.addEventListener('click', () => {
		zoom = Math.min(zoom * ZOOM_STEP, 3);
		if (cur) apply(cur);
	});
	bMinus.addEventListener('click', () => {
		zoom = Math.max(zoom / ZOOM_STEP, 0.4);
		if (cur) apply(cur);
	});

	// --- close --------------------------------------------------------------------------------------
	const onKey = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			if (document.querySelector(':popover-open')) return; // the note closes first
			e.preventDefault();
			close();
		} else if (e.key === 'Tab') {
			// keep the focus inside the view
			const f = [...view.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
				(x) => !x.hidden && x.offsetParent !== null && !(x as HTMLButtonElement).disabled,
			);
			if (!f.length) return;
			const first = f[0];
			const last = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			} else if (!view.contains(document.activeElement)) {
				e.preventDefault();
				first.focus();
			}
		}
	};
	const onFs = () => {
		if (fs && !document.fullscreenElement) {
			// Esc over the window «Справочные материалы»: the browser leaves the full screen by itself, without a key event. Only the window
			// closes, the model stays over the page
			const refs = document.querySelector<HTMLDialogElement>('dialog.rfw[open]');
			if (!refs) return close();
			fs = false;
			refs.close();
		}
		if (shown) fit();
	};
	let raf = 0;
	const onResize = () => {
		if (!shown) return;
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(fit);
	};
	document.addEventListener('keydown', onKey);
	document.addEventListener('fullscreenchange', onFs);
	window.addEventListener('resize', onResize);

	function close() {
		if (!open) return;
		open = false;
		document.removeEventListener('keydown', onKey);
		document.removeEventListener('fullscreenchange', onFs);
		window.removeEventListener('resize', onResize);
		cancelAnimationFrame(raf);
		ro.disconnect();
		document.querySelector<HTMLElement>(':popover-open')?.hidePopover?.();
		setCols(1);
		setUnwrap(false);
		setParts(null);
		for (const t of unwrapped) t.style.removeProperty('--igf-gap');
		marker.after(fig);
		marker.remove();
		spacer.remove();
		view.remove();
		if (theme0 === undefined) delete html.dataset.theme;
		else html.dataset.theme = theme0;
		// the scroll position comes back once fullscreen is over (leaving it relayouts the page) and once more on
		// the next frame
		const restore = () => window.scrollTo(scrollX, scrollY);
		restore();
		const after = () => {
			restore();
			requestAnimationFrame(restore);
		};
		if (document.fullscreenElement) document.exitFullscreen().then(after, after);
		else requestAnimationFrame(restore);
		trigger?.focus({ preventScroll: true });
	}
	bClose.addEventListener('click', close);
};
