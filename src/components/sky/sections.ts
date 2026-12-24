/** Sections of the sidebar and their chapters, with their constellations (constellations.ts) where they have one. */
import { stepsOf } from './steps';
import { CONSTELLATIONS, SECTION_SKY, RESERVE } from './constellations';
import { inCourse, isChapter } from '../chapterId';

type Route = App.Locals['starlightRoute'];
type Item = Route['sidebar'][number];
type Link = Extract<Item, { type: 'link' }>;

const linksOf = (items: Item[]): Link[] => items.flatMap((x) => (x.type === 'link' ? [x] : linksOf(x.entries)));

export interface SkyChapter {
	id: string;
	href: string;
	label: string;
	need: string;
}
export interface Section {
	key?: string; // constellation key; a reference section («Математика в физике») has none
	grade: string;
	section: string;
	chapters: SkyChapter[];
}
export type SkySection = Section & { key: string };

const warned = new Set<string>();

/**
 * Every section of the sidebar with its chapters in sidebar order and, in the course, its constellation. A section
 * missing from SECTION_SKY gets the next constellation of RESERVE (and a warning at build time), so a new section
 * never breaks.
 */
export const sectionsOf = (route: Route): Section[] => {
	const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
	const idOf = (href: string) => href.slice(base.length).replace(/\/$/, '');
	const used = new Set(Object.values(SECTION_SKY));
	const spare = RESERVE.filter((k) => !used.has(k));
	const out: Section[] = [];
	let nSpare = 0;
	for (const g of route.sidebar) {
		if (g.type !== 'group') continue;
		for (const s of g.entries) {
			if (s.type !== 'group') continue;
			const chapters = linksOf(s.entries)
				.map((l) => ({ id: idOf(l.href), href: l.href, label: l.label }))
				.filter((c) => isChapter(c.id))
				.map((c) => ({ ...c, need: stepsOf(c.id).join('') }));
			if (!chapters.length) continue;
			const name = `${g.label}/${s.label}`;
			let key: string | undefined = SECTION_SKY[name];
			if (!key && inCourse(chapters[0].id)) {
				// reserve constellations in order; should they run out, they repeat; with no reserve at all, the
				// constellations already in use repeat, so a new section never breaks the build
				const pool = spare.length ? spare : RESERVE.length ? RESERVE : Object.keys(CONSTELLATIONS);
				key = pool[nSpare++ % pool.length];
				if (!warned.has(name)) {
					warned.add(name);
					console.warn(`[sky] раздел «${name}» без созвездия в SECTION_SKY (constellations.ts): пока ${key}`);
				}
			}
			out.push({ key, grade: g.label, section: s.label, chapters });
		}
	}
	return out;
};

/** The sections of the course: each has its constellation. */
export const skySections = (route: Route): SkySection[] => sectionsOf(route).filter((s): s is SkySection => s.key !== undefined);
