/** Links of the exams' data (src/data/exams/) to the chapters: the name of the chapter comes from the chapter itself. */
import { getCollection } from 'astro:content';
import GithubSlugger from 'github-slugger';
import type { Exam } from '../../data/exams/types.ts';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const docs = await getCollection('docs');
const pages = new Map(docs.map((e) => [e.id, e.data.sidebar.label ?? e.data.title]));
const bodies = new Map(docs.map((e) => [e.id, e.body ?? '']));

const read = new Map<string, Map<string, string>>();
/** The sections of a page, anchor → heading, with the anchors that Astro gives to them. */
const headings = (id: string) => {
	const known = read.get(id);
	if (known) return known;
	const slugger = new GithubSlugger();
	const found = new Map([...bodies.get(id)!.matchAll(/^#{2,6} (.+)$/gm)].map(([, title]) => [slugger.slug(title), title.trim()] as const));
	read.set(id, found);
	return found;
};

export interface ChapterLink {
	href: string;
	label: string;
	/** «10 класс»; the pages of «Математика» have none */
	grade?: string;
}
/** «10-klass/…/impuls#импульс-тела» or, inside an exam, «#mehanika»: a section of its page «темы и формулы», «#»: the whole page. */
export const chapterLink = (to: string, exam: Exam): ChapterLink => {
	const [slug, anchor] = to.split('#');
	if (!slug && !anchor) return { href: `${base}uchebnik/ekzameny/${exam.id}-temy/`, label: 'Все темы и формулы' };
	if (!slug) {
		const section = exam.sections.find((s) => s.id === anchor);
		if (!section) throw new Error(`${exam.name}: нет раздела ${to}`);
		return { href: `${base}uchebnik/ekzameny/${exam.id}-temy/#${anchor}`, label: section.title };
	}
	const label = pages.get(`uchebnik/${slug}`);
	if (!label) throw new Error(`${exam.name}: нет главы ${slug}`);
	const grade = slug.match(/^(\d+)-klass/)?.[1];
	return { href: `${base}uchebnik/${slug}/${anchor ? `#${anchor}` : ''}`, label, grade: grade && `${grade}\u00a0класс` };
};

/** The same place named by its section: «Закон Гука», 10 класс. A section that does not exist stops the build. */
export const sectionLink = (to: string, exam: Exam): ChapterLink => {
	const link = chapterLink(to, exam);
	const [slug, anchor] = to.split('#');
	const title = headings(`uchebnik/${slug}`).get(anchor);
	if (!title) throw new Error(`${exam.name}: в главе ${slug} нет раздела «${anchor}»`);
	// a section named alike in every chapter says nothing alone
	return { ...link, label: title === 'Где это встречается' ? `${link.label}: где это встречается` : title };
};
