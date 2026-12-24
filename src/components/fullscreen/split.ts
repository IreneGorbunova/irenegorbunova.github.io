// «Полный экран» with the drawing of a model as large as the screen allows and everything else beside it («side») or in columns under it
// («top», for a wide and low drawing). It needs no marks in the model: the drawings are found by their size, the wrappers between them and
// the model's root are dissolved (display: contents), and what else they hold becomes blocks of text and controls (fs.css, .igf-split).
// While the model is used the drawing keeps its size on the screen: when the rest outgrows it, only the text gets smaller.

const CONTROLS = 'button, input, select, textarea, [role="slider"]';
/** between the drawing and the rest, and between two columns of the rest, in the model's own pixels */
const GAP = 22;
/** widths of one column of text and controls, in the model's own pixels: they are written for a column of a page or of a phone */
const COLUMN = [270, 330, 400, 500, 620];
/** the step in which a width between them is tried */
const STEP = 15;
/** widths of the drawing at which its height is measured; the narrowest is the smallest worth a layout of its own */
const PIC = [200, 400, 650, 950, 1300];
const MIN_PIC = PIC[0];

export interface Parts {
	/** the drawings with their frames and legends */
	pics: HTMLElement[];
	/** the drawings alone */
	main: Element[];
	/** all pictures that the model shows */
	seen: Element[];
	/** on the page: their widths and heights, and the area of the drawings alone */
	page: { w: number; h: number; a: number }[];
	/** the drawings in the rest, and their area on the page */
	other: Element[];
	otherArea: number;
	/** wrappers between the drawings and the root, dissolved in the view */
	wraps: HTMLElement[];
	/** everything else, in the order of the page; hidden blocks too, they may appear later */
	rest: HTMLElement[];
	/** the pictures in the rest and the widths they may take: a strip of a spectrum must not become as wide as the column */
	small: [e: HTMLElement | SVGElement, width: number][];
}
/** The drawing `wp` wide and the rest in `cols` columns, beside it or under it, each `wr` wide; in the model's own pixels, shown at the scale `s`. */
export interface SplitSize {
	kind: 'side' | 'top';
	/** several drawings in a row, all equally high; else one under another, all equally wide */
	row: boolean;
	wp: number;
	wr: number;
	cols: number;
	s: number;
	/** the area of the drawings on the screen, weighed with the size of the text */
	worth: number;
}

const box = (e: Element) => e.getBoundingClientRect();
const area = (e: Element) => box(e).width * box(e).height;
const shown = (e: Element) => e.getClientRects().length > 0 && area(e) > 0;
const inFlow = (e: Element) => !/absolute|fixed/.test(getComputedStyle(e).position);

/** the part of the largest drawing's area from which on another one counts */
const COUNTS = 0.3;
const pictures = (fig: Element): Element[] =>
	[...fig.querySelectorAll('svg, canvas')].filter(
		(e) => !e.parentElement!.closest('svg') && !e.closest('button, label, summary, .katex') && shown(e) && box(e).width > 100,
	);

/** The drawings of a model that count: the largest one and those of comparable size. Icons, formulas and thumbnails do not. A model may name them itself with
    data-fs-main: one, if the second drawing only accompanies it, or two that must stay alike. */
export const drawings = (fig: Element): Element[] => {
	const named = [...fig.querySelectorAll('[data-fs-main]')].filter(shown);
	if (named.length) return named;
	const all = pictures(fig);
	const top = Math.max(0, ...all.map(area));
	return all.filter((e) => area(e) >= COUNTS * top);
};

const wider = (e: Element) => e.scrollWidth > e.clientWidth + 3;
/** Is the end of a long formula or of a wide table hidden somewhere in the block? */
const clipped = (e: Element): boolean =>
	!e.matches('svg, .katex') &&
	e.clientWidth > 20 &&
	((wider(e) && getComputedStyle(e).overflowX !== 'visible') || [...e.children].some(clipped));

/** A wrapper that only arranges its children: nothing of it would be missed if it were not there. */
const plain = (e: Element) => {
	const cs = getComputedStyle(e);
	return (
		cs.backgroundColor === 'rgba(0, 0, 0, 0)' &&
		cs.backgroundImage === 'none' &&
		cs.borderTopWidth === '0px' &&
		cs.borderLeftWidth === '0px' &&
		cs.overflowY === 'visible' &&
		cs.transform === 'none' &&
		(cs.position === 'static' || [...e.children].every((c) => !shown(c) || inFlow(c)))
	);
};
const hasControls = (e: Element) => e.matches(CONTROLS) || [...e.querySelectorAll(CONTROLS)].some((c) => !c.closest('svg'));

/** From a drawing up to the block that belongs to the drawing alone: its frame, labels laid over it, a title above it, a legend under it. */
const blockOf = (pic: Element, fig: Element, others: Element[]): Element => {
	while (pic.parentElement !== fig) {
		const w = pic.parentElement!;
		if (others.some((o) => w.contains(o))) break;
		const near = [...w.children].filter((c) => c !== pic && shown(c) && inFlow(c));
		const { top, bottom, height } = box(pic);
		const words = (c: Element) => !hasControls(c) && !c.querySelector('svg, canvas, [draggable], [tabindex]') && box(c).height < 0.3 * height;
		const legend = near.every((c) => words(c) && (box(c).top >= bottom - 0.3 * height || box(c).bottom <= top + 0.1 * height));
		if (plain(w) && near.length && !legend) break;
		pic = w;
	}
	return pic;
};
const assemble = (fig: HTMLElement, pics: Element[], main: Element[]): Parts | null => {
	const wraps = new Set<Element>();
	for (const pic of pics)
		for (let w = pic.parentElement!; w !== fig; w = w.parentElement!) {
			if (!plain(w)) return null;
			wraps.add(w);
		}
	const blocks = (e: Element): Element[] =>
		[...e.children].flatMap((c) => (pics.includes(c) || c.matches('script, style, template, link') ? [] : wraps.has(c) ? blocks(c) : [c]));
	const rest = blocks(fig);
	if (!rest.some(shown)) return null;
	const inside = main.filter((e) => pics.some((b) => b.contains(e)));
	return {
		pics: pics as HTMLElement[],
		main: inside,
		seen: pictures(fig),
		page: pics.map((b) => ({ w: box(b).width, h: box(b).height, a: inside.filter((e) => b.contains(e)).reduce((t, e) => t + area(e), 0) })),
		other: main.filter((e) => !inside.includes(e)),
		otherArea: main.filter((e) => !inside.includes(e)).reduce((t, e) => t + area(e), 0),
		wraps: [...wraps] as HTMLElement[],
		rest: rest as HTMLElement[],
		small: rest.flatMap((b) => (b.matches('svg, canvas') ? [b] : [...b.querySelectorAll('svg, canvas')]))
			.filter((e) => !e.parentElement!.closest('svg') && shown(e))
			.map((e): Parts['small'][number] => [e as SVGElement, 1.3 * box(e).width]),
	};
};
/** The ways to tell the drawings of a model from the rest: together as they stand on the page, one under another, the largest one alone.
    To be called while the model is as on the page. */
export const partsOf = (fig: HTMLElement): Parts[] => {
	const main = drawings(fig);
	if (!main.length) return [];
	let all: Element = main[0];
	while (!main.every((e) => all.contains(e))) all = all.parentElement!;
	const together = all !== fig && (main.length === 1 || !hasControls(all)) ? assemble(fig, [blockOf(all, fig, [])], main) : null;
	const apart = main.length > 1 && main.length < 4 ? assemble(fig, main.map((e) => blockOf(e, fig, main.filter((o) => o !== e))), main) : null;
	// pictures of the same weight stay together: only one that is clearly larger may leave the others in the column
	const [largest, next] = [...main].sort((a, b) => area(b) - area(a));
	const alone = next && !next.hasAttribute('data-fs-main') && area(largest) > 1.25 * area(next) ? assemble(fig, [blockOf(largest, fig, main.filter((o) => o !== largest))], main) : null;
	return [together, apart, alone].filter((p) => p !== null);
};

/** The same parts with the tall plain blocks of the rest taken apart, so that they flow into several columns. */
export const finer = (p: Parts): Parts => {
	const wraps = [...p.wraps];
	const open = (e: HTMLElement): HTMLElement[] => {
		const kids = [...e.children].filter((c) => !c.matches('script, style, template, link')) as HTMLElement[];
		const seen = kids.filter(shown);
		const stacked = seen.every((c, i) => !i || box(c).top >= box(seen[i - 1]).bottom - 2);
		if (box(e).height < 160 || seen.length < 3 || !stacked || !plain(e) || e.matches('ul, ol, dl, table')) return [e];
		wraps.push(e);
		return kids.flatMap(open);
	};
	const rest = p.rest.flatMap(open);
	return { ...p, wraps, rest };
};

/** Puts the parts on their places (or back). */
export const dress = (fig: HTMLElement, p: Parts, on: boolean) => {
	fig.classList.toggle('igf-split', on);
	for (const e of p.pics) e.classList.toggle('igf-pic', on);
	for (const e of p.wraps) e.classList.toggle('igf-wrap', on);
	for (const e of p.rest) {
		// a lone word or button of a dissolved row stands on a line of its own; a row of buttons stays a row
		const inline = /^inline(?:-(block|flex|grid))?$/.exec(getComputedStyle(e).display);
		if (on && inline) {
			e.classList.add('igf-line');
			e.style.setProperty('--igf-line', inline[1] ?? 'block');
		}
		e.classList.toggle('igf-rest', on);
	}
	for (const [e, w] of p.small) {
		e.classList.toggle('igf-small', on);
		if (on) e.style.setProperty('--igf-most', `${w}px`);
		else e.style.removeProperty('--igf-most');
	}
	if (on) return;
	for (const e of p.rest) {
		e.classList.remove('igf-line');
		e.style.removeProperty('--igf-line');
	}
	for (const e of fig.querySelectorAll('.igf-stack')) e.classList.remove('igf-stack');
	fig.classList.remove('igf-top');
	fig.style.columnCount = '';
	for (const v of ['--igf-pad', '--igf-pad-top', '--igf-wp', '--igf-row', '--igf-h', '--igf-name']) fig.style.removeProperty(v);
	for (const e of p.pics) {
		e.classList.remove('igf-own');
		for (const v of ['--igf-w', '--igf-q', '--igf-x', '--igf-y']) e.style.removeProperty(v);
	}
};

/** How much a scale of the text is worth beside the size of the drawing: from `ref` on nothing more is gained. */
export const textWorth = (s: number, ref: number) => (s >= ref ? 1 : (s / ref) ** 1.6);

/** Measures and solves the layouts of one model; the model must be shown at its own size (no transform) and undressed. */
export const splitter = (fig: HTMLElement, holder: HTMLElement, p: Parts) => {
	const cs = getComputedStyle(fig);
	const px = (keys: string[]) => keys.reduce((t, k) => t + parseFloat(cs.getPropertyValue(k)), 0);
	const padL = px(['padding-left']);
	const padX = px(['padding-left', 'padding-right', 'border-left-width', 'border-right-width']);
	const padT = px(['padding-top']);
	const padY = px(['padding-top', 'padding-bottom', 'border-top-width', 'border-bottom-width']);
	const { page } = p;
	const others = () => p.other.filter(shown).reduce((t, e) => t + area(e), 0);
	const pageArea = page.reduce((t, q) => t + q.a, 0);
	/** Drawings that were alike on the page should not become a large and a small one: what the largest gains counts less then. */
	const even = (main: number, other: number) => (p.otherArea ? 0.6 + 0.4 * Math.min(1, other / p.otherArea / (main / pageArea)) : 1);
	dress(fig, p, true);
	fig.style.setProperty('--igf-pad', `${padL}px`);
	fig.style.setProperty('--igf-pad-top', `${padT}px`);
	// rows of the rest that were made for the width of the page
	const rows = p.rest.flatMap((e) => [e, ...e.querySelectorAll<HTMLElement>('*')]).filter((e) => !e.closest('svg, .katex') && e.children.length > 1 && /^(grid|flex)$/.test(getComputedStyle(e).display));

	/** the heights of the drawings at these widths */
	const heightsAt = (w: number[]) => {
		p.pics.forEach((e, i) => e.style.setProperty('--igf-w', `${w[i]}px`));
		return p.pics.map((e) => box(e).height);
	};
	// The styles of a model may ask for its width (@container). A block of drawings is asked for its own width if that gives it the look that it
	// has on the page, else it takes the look of a wide page.
	fig.style.setProperty('--igf-name', cs.containerName || 'none');
	const off = () => heightsAt(page.map((q) => q.w)).map((h, i) => Math.abs(h - page[i].h));
	const wide = off();
	for (const e of p.pics) e.classList.add('igf-own');
	const own = off();
	p.pics.forEach((e, i) => own[i] > wide[i] - 2 && e.classList.remove('igf-own'));
	const alike = page.every((q, i) => Math.min(own[i], wide[i]) < 0.12 * q.h);
	// A drawing that its own script draws for the width of the page does not follow a new width at once: it stays as it is and is magnified.
	const total = (w: number) => heightsAt(page.map(() => w)).reduce((t, h) => t + h, 0);
	const magnified = total(900) - total(500) < 0.25 * total(900);

	/** widths of the drawings: in a column all alike, in a row so that they are equally high */
	const widths = (row: boolean, wp: number) => {
		if (!row) return page.map(() => wp);
		const share = page.reduce((t, q) => t + q.w / q.h, 0);
		return page.map((q) => ((wp - GAP * (page.length - 1)) * q.w) / q.h / share);
	};
	/** area of the drawings at these widths */
	const areaOf = (w: number[]) => page.reduce((t, q, i) => t + q.a * (w[i] / q.w) ** 2, 0);
	// what a model may change later: a caption under a drawing takes one more line, another case has a drawing of another shape
	const heights = () => p.pics.map((e) => (e instanceof SVGElement ? 0 : e.offsetHeight));
	const shapes = () => p.main.map((e) => (e.matches('svg, canvas') ? box(e).height / box(e).width : 1));
	let laid = { heights: heights(), shapes: shapes() };
	const lay = ({ kind, row, wp, wr, cols }: Omit<SplitSize, 's' | 'worth'>, h = 0) => {
		const right = cols * wr + (cols - 1) * GAP;
		const w = widths(row, wp);
		p.pics.forEach((e, i) => {
			e.style.setProperty('--igf-w', `${magnified ? page[i].w : w[i]}px`);
			e.style.setProperty('--igf-q', String(magnified ? w[i] / page[i].w : 1));
		});
		fig.classList.toggle('igf-top', kind === 'top');
		fig.style.columnCount = cols > 1 ? String(cols) : '';
		fig.style.setProperty('--igf-wp', `${wp}px`);
		fig.style.setProperty('--igf-h', `${h}px`);
		holder.style.width = `${(kind === 'top' ? right : wp + GAP + right) + padX}px`;
		const h0 = p.pics.map((e) => box(e).height);
		if (kind === 'top') fig.style.setProperty('--igf-row', `${Math.max(...h0)}px`);
		for (const e of rows) e.classList.remove('igf-stack');
		// too narrow: a slider shorter than a finger's way, a text of a word or two in a line, buttons that touch each other
		const squeezed = (c: Element) => {
			const { width, height } = box(c);
			return (
				(width < 130 && !!c.querySelector('input[type="range"]')) ||
				(width < 110 && height > 78 && !c.querySelector('svg, canvas, button')) ||
				[...c.querySelectorAll('button, label')].some((b) => b.clientWidth > 0 && b.clientWidth < 34 && b.textContent!.trim().length > 1)
			);
		};
		const crowded = rows.filter((e) => shown(e) && (wider(e) || [...e.children].some(squeezed)));
		for (const e of crowded) e.classList.add('igf-stack');
		// beside the text the drawings stand in the middle of the height, above it in the middle of the width
		const high = row ? Math.max(...h0) : h0.reduce((t, x) => t + x, 0) + GAP * (h0.length - 1);
		let x = padL + (kind === 'top' ? (right - wp) / 2 : 0);
		let y = padT + (kind === 'top' ? 0 : Math.max(0, (h - padY - high) / 2));
		p.pics.forEach((e, i) => {
			e.style.setProperty('--igf-x', `${x}px`);
			e.style.setProperty('--igf-y', `${y}px`);
			if (row) x += w[i] + GAP;
			else y += h0[i] + GAP;
		});
		laid = { heights: heights(), shapes: shapes() };
	};
	/** does everything find room in a height of H pixels */
	const fits = (l: SplitSize, H: number) => {
		lay(l);
		const bottom = Math.max(...p.pics.map((e) => box(e).bottom)) - box(fig).top;
		return Math.max(holder.offsetHeight, bottom + padY - padT) <= H / l.s + 1;
	};
	return {
		lay,
		/** the drawings look here as they do on the page */
		alike,
		/** the model still shows these drawings, in this shape, and no new large one */
		valid: () =>
			p.pics.every(shown) &&
			shapes().every((q, i) => Math.abs(q / laid.shapes[i] - 1) < 0.03) &&
			pictures(fig).every((e) => p.seen.includes(e) || area(e) < COUNTS * Math.max(...p.main.map(area))),
		/** a block of drawings changed its height by itself */
		moved: () => heights().some((h, i) => Math.abs(h - laid.heights[i]) > 1),
		/** the drawings on the left, the rest beside them in one or two columns, on a room of W × H pixels */
		side(W: number, H: number, scales: number[], ref: number, cols: number, row: boolean): SplitSize | null {
			const heightOf = (e: number[]) => (row ? Math.max(...e) : e.reduce((t, x) => t + x, GAP * (e.length - 1)));
			const pic = PIC.map((w) => {
				const each = widths(row, w);
				return { w, h: heightOf(magnified ? page.map((q, i) => (q.h * each[i]) / q.w) : heightsAt(each)) };
			});
			/** the widest drawings not higher than h, with their area */
			const widest = (h: number, limit: number) => {
				let found: { w: number; a: number } | null = null;
				for (let i = 1; i < pic.length; i++)
					for (let u = 0; u <= 1; u += 0.05) {
						const [q, r] = [pic[i - 1], pic[i]];
						const w = q.w + (r.w - q.w) * u;
						if (w <= limit && q.h + (r.h - q.h) * u <= h) found = { w, a: areaOf(widths(row, w)) };
					}
				return found;
			};
			const rest = COLUMN.slice(0, cols > 1 ? 4 : COLUMN.length).map((wr) => {
				lay({ kind: 'side', row, wp: MIN_PIC, wr, cols });
				const top = box(fig).top;
				return { wr, h: Math.max(0, ...p.rest.filter((e) => shown(e) && inFlow(e)).map((e) => box(e).bottom - top)) - padT, a: others(), cut: p.rest.some(clipped) };
			});
			/** the column at a width between the measured ones: its height by a straight line, a cut formula by the narrower one */
			const column = (wr: number) => {
				const i = Math.max(1, rest.findIndex((r) => r.wr >= wr));
				const [q, r] = [rest[i - 1], rest[i]];
				const u = (wr - q.wr) / (r.wr - q.wr);
				return { h: q.h + (r.h - q.h) * u, a: q.a + (r.a - q.a) * u, cut: u < 1 ? q.cut : r.cut };
			};
			let best: SplitSize | null = null;
			for (let wr = rest[0].wr; wr <= rest[rest.length - 1].wr; wr += STEP) {
				const r = column(wr);
				for (const s of scales) {
					const h = H / s - padY;
					if (r.h > h) continue;
					const right = cols * wr + (cols - 1) * GAP;
					const pics = widest(h, W / s - padX - GAP - right);
					if (!pics) continue;
					const worth = (pics.a + r.a) * even(pics.a, r.a) * s * s * textWorth(s, ref) * (r.cut ? 0.3 : 1);
					if (!best || worth > best.worth * 1.001) best = { kind: 'side', row, wp: pics.w, wr, cols, s, worth };
				}
			}
			if (!best) return null;
			// The columns take the width that is left, up to a comfortable line. The parts were measured one by one: the whole is measured once more,
			// and where it does not fit (a drawing in the column grows with it, a line breaks once more) the main drawing gives way a little.
			const { s } = best;
			for (let k = 0; k < 5; k++) {
				const wp = best.wp * 0.96 ** Math.max(0, k - 1);
				const free = (W / s - padX - GAP - wp - (cols - 1) * GAP) / cols;
				const wr = k === 0 || k > 1 ? Math.min(Math.max(best.wr, Math.floor(free)), COLUMN[COLUMN.length - 1]) : best.wr;
				const l: SplitSize = { ...best, wp, wr, worth: best.worth * (wp / best.wp) ** 2 };
				if (fits(l, H)) return l;
			}
			return null;
		},
		/** a wide drawing, or two or three in a row, across the screen, the rest in columns under it */
		top(W: number, H: number, scales: number[], ref: number): SplitSize | null {
			// for low drawings only: a square one would leave no room under it
			const aspect = 1 / page.reduce((t, q) => t + q.w / q.h, 0);
			if (aspect > 0.6) return null;
			const height = () => Math.max(...p.pics.map((e) => box(e).height));
			// what a legend adds to the height of the row
			lay({ kind: 'top', row: true, wp: 900, wr: 440, cols: 2 });
			const legend = height() - aspect * 900;
			let best: SplitSize | null = null;
			for (const cols of [2, 3, 4]) {
				const column = (s: number) => (W / s - padX - (cols - 1) * GAP) / cols;
				const able = scales.filter((s) => column(s) >= COLUMN[0]);
				if (!able.length) continue;
				// the height of the columns, measured at three scales, between them by a straight line
				const probes = [...new Set([able[0], able[able.length >> 1], able[able.length - 1]])].map((s) => {
					lay({ kind: 'top', row: true, wp: MIN_PIC, wr: column(s), cols });
					return { s, h: fig.offsetHeight - height(), a: others(), cut: p.rest.some(clipped) };
				});
				for (const s of able) {
					const i = Math.max(1, probes.findIndex((q) => q.s <= s));
					const [q, r] = [probes[i - 1], probes[i] ?? probes[i - 1]];
					const h = q.h + ((r.h - q.h) * (q.s - s)) / (q.s - r.s || 1);
					const width = W / s - padX;
					const wp = Math.floor(Math.min(width, (H / s - h - legend - 2) / aspect));
					if (wp < 0.5 * width) continue;
					const a = areaOf(widths(true, wp));
					const worth = (a + q.a) * even(a, q.a) * s * s * textWorth(s, ref) * (q.cut ? 0.3 : 1);
					if (!best || worth > best.worth * 1.001) best = { kind: 'top', row: true, wp, wr: column(s), cols, s, worth };
				}
			}
			for (let k = 0; best && k < 4; k++) {
				const l: SplitSize = { ...best, wp: best.wp * 0.96 ** k, worth: best.worth * 0.92 ** k };
				if (fits(l, H)) return l;
			}
			return null;
		},
		/** the drawing and the rest keep their places on the screen, the text is shown at the scale `s` */
		at(l: SplitSize, s: number): SplitSize {
			const q = l.s / s;
			const fixed = padX + (l.cols - 1) * GAP + (l.kind === 'side' ? GAP : 0);
			return { ...l, wp: l.wp * q, wr: ((l.wr * l.cols + fixed) * q - fixed) / l.cols, s };
		},
		fits,
	};
};
