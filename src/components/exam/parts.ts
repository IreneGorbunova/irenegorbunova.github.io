/**
 * The parts of the pages «ОГЭ и ЕГЭ» (src/content/docs/uchebnik/ekzameny/) that are filled with data: a written solution with notes (Solutions.astro),
 * somebody's solution to be marked (Expert.astro), a justification to be put together (Justify.astro). All texts are HTML; a formula: m`…` below.
 */
import katex from 'katex';

/** A formula inside a line, set at build time: m('\\dfrac{mg}{2}'). Russian letters go into \text{}. */
export const m = (tex: string): string => katex.renderToString(tex, { throwOnError: true, strict: false, displayMode: false });

/**
 * A short formula does not break after its «=», and the unit, the dash or the full stop after a formula stay on its line: browsers may break between KaTeX and
 * a no-break space. Used where the texts of the data files are shown. A long formula has to break somewhere, it is left alone.
 */
export const glue = (html: string): string => {
	const OPEN = '<span class="katex">';
	let out = '';
	let at = 0;
	for (let start = html.indexOf(OPEN); start >= 0; start = html.indexOf(OPEN, at)) {
		let depth = 0;
		let end = html.length;
		for (const tag of html.slice(start).matchAll(/<(\/?)span\b[^>]*>/g)) {
			depth += tag[1] ? -1 : 1;
			if (depth) continue;
			end = start + tag.index + tag[0].length;
			break;
		}
		const formula = html.slice(start, end);
		const tex = /<annotation[^>]*>([^<]*)</.exec(formula)?.[1] ?? '';
		const short = tex.length <= 26 && !/frac|sqrt/.test(tex);
		const after = formula.split('class="base"').length <= 4 ? (/^(?:(?:\u00a0|&nbsp;)[^\s<&\u00a0]+|[.,;:!?)]+)/.exec(html.slice(end))?.[0] ?? '') : '';
		out += html.slice(at, start) + (short || after ? `<span class="ex-nw">${formula}${after}</span>` : formula);
		at = end + after.length;
	}
	return out + html.slice(at);
};

/** A line of a written solution. `note` stands beside it: what it earns by the criteria (`ok`), what is lost (`loss`), or a remark. */
export interface Step {
	html: string;
	note?: string;
	kind?: 'ok' | 'loss' | 'say';
}
/** The same problem written once more: how many points it gets and why. */
export interface Variant {
	points: number;
	steps: Step[];
	verdict: string;
}

/** A criterion of the exam for one work: is it met, and where one sees it. */
export interface Criterion {
	text: string;
	ok: boolean;
	why: string;
}
/** Somebody's work: the pupil marks it, then sees the marks by the criteria. */
export interface Work {
	/** «№ 22», the number of the task in the exam */
	no: string;
	task: string;
	max: number;
	points: number;
	/** the lines of the work as they were written */
	lines: string[];
	criteria: Criterion[];
	verdict: string;
}

/** A sentence for the justification: needed here or not, and why. */
export interface Phrase {
	html: string;
	need: boolean;
	why: string;
}
export interface JustifyCase {
	task: string;
	phrases: Phrase[];
	/** what to say when the choice is right: why just these */
	why: string;
}

const FORMS: Record<string, [string, string, string]> = { балл: ['балл', 'балла', 'баллов'] };
/** «1 балл», «3 балла», «5 баллов» */
export const points = (n: number): string => {
	const [one, few, many] = FORMS.балл;
	const last = n % 10;
	return `${n}\u00a0${n % 100 > 10 && n % 100 < 20 ? many : last === 1 ? one : last > 1 && last < 5 ? few : many}`;
};
