/**
 * The interactive tasks of the chapters, the data and the rules (no DOM: used by Itask.astro at build time and by run.ts
 * in the browser). A task is a list of cases; a case has one picture and one or several questions asked one after another.
 *
 * Texts are HTML strings («<i>s</i>», «5&nbsp;м»). For every question:
 *   ask       the question;
 *   answer    how it is answered and what is right (the four kinds below);
 *   hint      after a wrong answer that has no hint of its own; it leads on and never tells the answer;
 *   hint2     the same after the second and later wrong answers (optional);
 *   why       one sentence after a right answer;
 *   solution  «Показать решение», offered after two wrong answers (without it `why` is shown).
 */
export type Dir = 'up' | 'up-right' | 'right' | 'down-right' | 'down' | 'down-left' | 'left' | 'up-left';
export type Change = 'up' | 'down' | 'same';

/** A number with a unit: right within `tol` (absolute). `traps` are typical wrong numbers, each with its own hint. */
export interface NumberAnswer {
	kind: 'number';
	value: number;
	unit: string;
	tol?: number;
	traps?: { value: number; hint: string }[];
}
/** One of several buttons, checked at the tap. `right` is the index; the other options may have their own hints. */
export interface ChoiceAnswer {
	kind: 'choice';
	right: number;
	options: { text: string; hint?: string }[];
}
/** «увеличится / уменьшится / не изменится», checked at the tap. */
export interface ChangeAnswer {
	kind: 'change';
	right: Change;
	hints: Partial<Record<Change, string>>;
}
/** An arrow set in the picture: a point of ArrowPick.astro and one of eight directions. */
export interface ArrowAnswer {
	kind: 'arrow';
	at: string;
	dir: Dir;
	/** the color and the letter of the arrow once it is right */
	color: 'red' | 'green' | 'blue' | 'gold';
	letter: string;
	sub?: string;
	/** hints for wrong points, by the point's id, and for wrong directions at the right point */
	points?: Record<string, string>;
	dirs?: Partial<Record<Dir, string>>;
}
export type Answer = NumberAnswer | ChoiceAnswer | ChangeAnswer | ArrowAnswer;

export interface Question {
	ask: string;
	answer: Answer;
	hint?: string;
	hint2?: string;
	why: string;
	solution?: string;
}
export interface Case {
	questions: Question[];
}

/** The directions clockwise from «up», with their names; 45° apart. */
export const DIRS: { dir: Dir; name: string }[] = [
	{ dir: 'up', name: 'вверх' },
	{ dir: 'up-right', name: 'вверх и вправо' },
	{ dir: 'right', name: 'вправо' },
	{ dir: 'down-right', name: 'вниз и вправо' },
	{ dir: 'down', name: 'вниз' },
	{ dir: 'down-left', name: 'вниз и влево' },
	{ dir: 'left', name: 'влево' },
	{ dir: 'up-left', name: 'вверх и влево' },
];
/** The unit vector of a direction on the screen (y down). */
export const vector = (dir: Dir): { x: number; y: number } => {
	const a = (DIRS.findIndex((d) => d.dir === dir) * Math.PI) / 4;
	return { x: Math.sin(a), y: -Math.cos(a) };
};
/** The nearest of the eight directions to a shift on the screen. */
export const snap = (dx: number, dy: number): Dir => DIRS[(Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8].dir;

export const CHANGES: { change: Change; text: string }[] = [
	{ change: 'up', text: 'увеличится' },
	{ change: 'down', text: 'уменьшится' },
	{ change: 'same', text: 'не изменится' },
];

export type Tone = 'ask' | 'no' | 'right' | 'solution';
export interface Message {
	key: string;
	tone: Tone;
	html: string;
}

/** Every message a question can show, by key. The page holds them all, so the frame has the height of the longest. */
export const messages = (q: Question): Message[] => {
	const a = q.answer;
	const list: Message[] = [];
	const add = (key: string, tone: Tone, html?: string) => html && list.push({ key, tone, html });
	if (a.kind === 'number') {
		add('empty', 'ask', 'Впишите число, например 2,5.');
		add('unit', 'ask', `Нужен ответ в других единицах: ${a.unit}.`);
		a.traps?.forEach((t, i) => add(`trap${i}`, 'no', t.hint));
	} else if (a.kind === 'choice') a.options.forEach((o, i) => i !== a.right && add(`option${i}`, 'no', o.hint));
	else if (a.kind === 'change') CHANGES.forEach((c, i) => c.change !== a.right && add(`option${i}`, 'no', a.hints[c.change]));
	else {
		add('empty', 'ask', 'Сначала нажмите на точку, потом на стрелку рядом с ней.');
		for (const [id, hint] of Object.entries(a.points ?? {})) add(`point:${id}`, 'no', hint);
		for (const [dir, hint] of Object.entries(a.dirs ?? {})) add(`dir:${dir}`, 'no', hint);
	}
	add('hint', 'no', q.hint);
	add('hint2', 'no', q.hint2);
	add('why', 'right', q.why);
	add('solution', 'solution', q.solution ?? q.why);
	return list;
};

/** What the browser needs to check an answer (the texts are in the page already). */
export type Rule =
	| { kind: 'number'; value: number; unit: string; tol: number; traps: number[] }
	| { kind: 'option'; right: number }
	| { kind: 'arrow'; at: string; dir: Dir; color: string; letter: string; sub: string };
export const rule = (a: Answer): Rule => {
	if (a.kind === 'number') return { kind: 'number', value: a.value, unit: a.unit, tol: a.tol ?? 0, traps: (a.traps ?? []).map((t) => t.value) };
	if (a.kind === 'choice') return { kind: 'option', right: a.right };
	if (a.kind === 'change') return { kind: 'option', right: CHANGES.findIndex((c) => c.change === a.right) };
	return { kind: 'arrow', at: a.at, dir: a.dir, color: a.color, letter: a.letter, sub: a.sub ?? '' };
};

/** «0,5», «0.5», «−3», «1 200», «4 км/ч» → a number and the unit written after it; null when there is no number. */
export const parseNumber = (text: string): { value: number; unit: string } | null => {
	const m = /^([+\-−–]?)\s*(\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?|[.,]\d+)\s*(\D*)$/.exec(text.trim());
	if (!m) return null;
	const value = Number(m[2].replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'));
	if (!Number.isFinite(value)) return null;
	return { value: /[-−–]/.test(m[1]) ? -value : value, unit: m[3].trim() };
};
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(b));

export type Given = { kind: 'number'; text: string } | { kind: 'option'; index: number } | { kind: 'arrow'; at: string | null; dir: Dir | null };
/** `keys`: the messages that fit, the best first (the caller takes the first one the question has). */
export interface Verdict {
	result: 'right' | 'wrong' | 'unfinished';
	keys: string[];
}
const right: Verdict = { result: 'right', keys: ['why'] };
export const judge = (r: Rule, given: Given): Verdict => {
	if (r.kind === 'number' && given.kind === 'number') {
		const n = parseNumber(given.text);
		if (!n) return { result: 'unfinished', keys: ['empty'] };
		if (n.unit && n.unit.replace(/[\s.]/g, '').toLowerCase() !== r.unit.replace(/[\s.]/g, '').toLowerCase()) return { result: 'unfinished', keys: ['unit'] };
		if (near(n.value, r.value, r.tol)) return right;
		const i = r.traps.findIndex((t) => near(n.value, t, r.tol));
		return { result: 'wrong', keys: i < 0 ? [] : [`trap${i}`] };
	}
	if (r.kind === 'option' && given.kind === 'option') return given.index === r.right ? right : { result: 'wrong', keys: [`option${given.index}`] };
	if (r.kind === 'arrow' && given.kind === 'arrow') {
		if (!given.at || !given.dir) return { result: 'unfinished', keys: ['empty'] };
		if (given.at !== r.at) return { result: 'wrong', keys: [`point:${given.at}`] };
		return given.dir === r.dir ? right : { result: 'wrong', keys: [`dir:${given.dir}`] };
	}
	throw new Error(`itask: an answer «${given.kind}» to a question «${r.kind}»`);
};

/** The case to go to next: the first unsolved one after `from`, round the end; −1 when all are solved. */
export const nextCase = (from: number, count: number, solved: ReadonlySet<number>): number => {
	for (let i = 1; i <= count; i++) if (!solved.has((from + i) % count)) return (from + i) % count;
	return -1;
};
