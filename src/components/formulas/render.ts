/**
 * Build-time HTML for formula cards. KaTeX throws on bad TeX, so a typo fails the build.
 */
import katex from 'katex';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CollectionEntry } from 'astro:content';
import { validMathml } from '../../plugins/mathml.mjs';
import { leadingPunct, keepWithPunct } from '../../plugins/nobreak.mjs';

export type Formula = NonNullable<CollectionEntry<'docs'>['data']['formulas']>[number];

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const tex = (s: string, displayMode = false) =>
	validMathml(katex.renderToString(s, { displayMode, throwOnError: true }));

/** Plain text with inline math in $…$; punctuation right after a formula stays on its line (plugins/nobreak.mjs). */
export const inline = (s: string) => {
	const parts = s.split(/(\$[^$]+\$)/);
	return parts
		.map((part, i) => {
			if (!(part.startsWith('$') && part.endsWith('$'))) return esc(part);
			const punct = leadingPunct(parts[i + 1] ?? '');
			parts[i + 1] = (parts[i + 1] ?? '').slice(punct.length);
			return keepWithPunct(tex(part.slice(1, -1)), punct);
		})
		.join('');
};

/**
 * The picture of a concept card (`pic`: an SVG in public/cards/), inlined so that its text and lines take the theme's
 * colors (currentColor, theme variables). A missing file fails the build.
 */
const pics = new Map<string, string>();
export const picHtml = (f: Formula) => {
	if (!f.pic) return '';
	if (!pics.has(f.pic)) {
		const svg = readFileSync(join(process.cwd(), 'public/cards', f.pic), 'utf8').replace(/<!--[\s\S]*?-->\s*/g, '').trim();
		pics.set(f.pic, `<div class="kf-pic">${svg}</div>`);
	}
	return pics.get(f.pic)!;
};

/** The parts a card face is built from (HTML strings; empty when absent). */
export interface CardParts {
	key: string;
	chapter: string;
	href: string;
	name: string;
	ask: string;
	tex: string;
	def: string;
	pic: string;
	symbols: string;
	note: string;
}

export const symbolsHtml = (f: Formula) =>
	f.symbols?.length
		? `<dl class="kf-sym">${f.symbols
				.map(
					(x) =>
						`<div><dt>${tex(x.s)}</dt><dd>${inline(x.is)}${
							x.unit ? `, <span class="kf-sym__unit">${esc(x.unit)}</span>` : ''
						}</dd></div>`,
				)
				.join('')}</dl>`
		: '';

export const cardParts = (entryId: string, chapter: string, href: string, f: Formula): CardParts => ({
	key: `${entryId}/${f.id}`,
	chapter: esc(chapter),
	href,
	name: inline(f.name),
	ask: inline(f.ask ?? f.name),
	tex: f.tex ? tex(f.tex, true) : '',
	def: f.def ? inline(f.def) : '',
	pic: picHtml(f),
	symbols: symbolsHtml(f),
	note: f.note ? inline(f.note) : '',
});

/** Chapter title for a docs entry: the sidebar label if set, else the title. */
export const chapterLabel = (entry: CollectionEntry<'docs'>) => entry.data.sidebar?.label ?? entry.data.title;
