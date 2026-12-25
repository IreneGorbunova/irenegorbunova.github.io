/**
 * The interactive tasks of the chapters, the data and the rules (no DOM: used by Itask.astro at build time and by run.ts
 * in the browser). A task is a list of cases; a case has one picture and one or several questions asked one after another.
 *
 * Texts are HTML strings («<i>s</i>», «5&nbsp;м»). For every question:
 *   ask       the question;
 *   answer    how it is answered and what is right (the seven kinds below);
 *   hint      after a wrong answer that has no hint of its own; it leads on and never tells the answer;
 *   hint2     the same after the second and later wrong answers (optional);
 *   why       one sentence after a right answer;
 *   solution  «Показать решение», offered after two wrong answers (without it `why` is shown).
 */
export type Dir = 'up' | 'up-right' | 'right' | 'down-right' | 'down' | 'down-left' | 'left' | 'up-left';
export type Change = 'up' | 'down' | 'same';

/** A number with a unit: right within `tol` (absolute). `traps` are typical wrong numbers, each with its own hint; `tol` holds for them too, in proportion for
 * those smaller than the answer. */
export interface NumberAnswer {
	kind: 'number';
	value: number;
	unit: string;
	tol?: number;
	traps?: { value: number; hint: string }[];
	/** the answer is the exponent in «10<sup>?</sup>»: a pupil who types the whole power is asked for the exponent alone */
	exponent?: boolean;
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
	/** the letter carries the vector arrow, as in the pictures of grades 9–11 */
	vec?: boolean;
	/** hints for wrong points, by the point's id, and for wrong directions at the right point */
	points?: Record<string, string>;
	dirs?: Partial<Record<Dir, string>>;
}
/** A card with words in the answer field; without cards the pupil taps the objects of the picture (Item.astro). */
export interface Card {
	id: string;
	text: string;
}
/** 3–5 things put in order: they get the numbers 1, 2, 3 … as the pupil taps them, a tap on a numbered one takes it back. */
export interface OrderAnswer {
	kind: 'order';
	/** the ids of all the things, in the right order */
	right: string[];
	cards?: Card[];
	/** the hint for the opposite order, and hints by the first thing that stands in a wrong place */
	reverse?: string;
	wrong?: Record<string, string>;
}
/** One or several objects of the picture, or statements of a list. */
export interface PickAnswer {
	kind: 'pick';
	right: string[];
	cards?: Card[];
	/** the question says how many («выберите два верных утверждения»): another number is not checked */
	exact?: boolean;
	/** hints for wrong things, by id, and for a right but incomplete choice */
	wrong?: Record<string, string>;
	missing?: string;
}
/** A ray, a needle or an arrow turned round a point (Turn.astro): degrees clockwise from «up», as a clock hand. */
export interface TurnAnswer {
	kind: 'turn';
	value: number;
	/** right within `tol` degrees (default 5); `period` 180 for a line without a head, whose ends are alike */
	tol?: number;
	period?: number;
	traps?: { value: number; hint: string }[];
	/** the angle written beside the picture: «Угол с перпендикуляром: 35°», counted from `zero`; without it a line how to turn */
	readout?: { label: string; zero: number };
}
export type Answer = NumberAnswer | ChoiceAnswer | ChangeAnswer | ArrowAnswer | OrderAnswer | PickAnswer | TurnAnswer;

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
		add('unit', 'ask', `Впишите только число.${a.unit && ` Единицы ответа: ${a.unit.replace(/\.$/, '')}.`}`);
		if (a.exponent) add('power', 'ask', 'Впишите только показатель.');
		a.traps?.forEach((t, i) => add(`trap${i}`, 'no', t.hint));
	} else if (a.kind === 'choice') a.options.forEach((o, i) => i !== a.right && add(`option${i}`, 'no', o.hint));
	else if (a.kind === 'change') CHANGES.forEach((c, i) => c.change !== a.right && add(`option${i}`, 'no', a.hints[c.change]));
	else if (a.kind === 'order') {
		add('empty', 'ask', 'Поставьте все номера: нажимайте по порядку, начиная с первого.');
		add('reverse', 'no', a.reverse);
		// a hint belongs to the thing that was put too early; the first one of the right order cannot be
		if (a.wrong?.[a.right[0]]) throw new Error(`a hint that nobody can see: «${a.wrong[a.right[0]]}»`);
		for (const [id, hint] of Object.entries(a.wrong ?? {})) add(`item:${id}`, 'no', hint);
	} else if (a.kind === 'pick') {
		add('empty', 'ask', a.exact ? `Сколько нужно отметить: ${a.right.length}.` : 'Сначала отметьте ответ.');
		for (const [id, hint] of Object.entries(a.wrong ?? {})) add(`item:${id}`, 'no', hint);
		add('missing', 'no', a.missing ?? 'Лишнего вы не отметили, но это ещё не всё.');
	} else if (a.kind === 'turn') {
		add('empty', 'ask', 'Сначала потяните за кружок на конце.');
		a.traps?.forEach((t, i) => add(`trap${i}`, 'no', t.hint));
	} else {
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
	| { kind: 'number'; value: number; unit: string; tol: number; traps: number[]; exponent: boolean }
	| { kind: 'option'; right: number }
	| { kind: 'arrow'; at: string; dir: Dir; color: string; letter: string; sub: string; vec: boolean }
	| { kind: 'order'; right: string[] }
	| { kind: 'pick'; right: string[]; exact: boolean }
	| { kind: 'turn'; value: number; tol: number; period: number; traps: number[]; zero: number };
export const rule = (a: Answer): Rule => {
	if (a.kind === 'number') return { kind: 'number', value: a.value, unit: a.unit, tol: a.tol ?? 0, traps: (a.traps ?? []).map((t) => t.value), exponent: a.exponent ?? false };
	if (a.kind === 'choice') return { kind: 'option', right: a.right };
	if (a.kind === 'change') return { kind: 'option', right: CHANGES.findIndex((c) => c.change === a.right) };
	if (a.kind === 'order') return { kind: 'order', right: a.right };
	if (a.kind === 'pick') return { kind: 'pick', right: a.right, exact: a.exact ?? false };
	if (a.kind === 'turn') return { kind: 'turn', value: a.value, tol: a.tol ?? 5, period: a.period ?? 360, traps: (a.traps ?? []).map((t) => t.value), zero: a.readout?.zero ?? 0 };
	return { kind: 'arrow', at: a.at, dir: a.dir, color: a.color, letter: a.letter, sub: a.sub ?? '', vec: a.vec ?? false };
};

// «1/2», «-3/4 Ом», «2,5/5»; looked for in the text as typed, where «2²» and «1½» are not yet the digits 22 and 11/2
const FRACTION = /^\s*([+\-−–—]?)\s*(\d+(?:[.,]\d+)?)\s*[/⁄]\s*(\d+(?:[.,]\d+)?)\s*(.*)$/;
// «10³ м», «10^-3», «−10²»: a power of ten without a factor, also looked for in the text as typed
const POWER = /^\s*([+\-−–—]?)\s*10\s*(?:\^\s*([+\-−–—]?\s*\d+)|([⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))\s*(.*)$/;
const plainMinus = (text: string) => text.normalize('NFKC').replace(/[−–—]/g, '-').replace(/\s/g, '');
/** «0,5», «0.5», «−3», «1 200», «4·10⁻³», «10³», «1/2», «4 км/ч» → a number, the unit written after it and whether it was
 * typed with a power of ten; null when there is no number. */
export const parseNumber = (text: string): { value: number; unit: string; power: boolean } | null => {
	const part = FRACTION.exec(text);
	const [over, under] = part ? [part[2], part[3]].map((v) => Number(v.replace(',', '.'))) : [0, 0];
	if (part && under) return { value: (/[−–—-]/.test(part[1]) ? -over : over) / under, unit: part[4].trim(), power: false };
	const ten = POWER.exec(text);
	const only = ten ? Number(`${plainMinus(ten[1])}1e${plainMinus(ten[2] ?? ten[3])}`) : NaN;
	if (ten && Number.isFinite(only)) return { value: only, unit: ten[4].trim(), power: true };
	// NFKC: a superscript becomes a digit, a narrow space a space
	const m = /^([+-]?)\s*(\d[\d\s]*(?:[.,]\d+)?|[.,]\d+)\s*(?:[·⋅•*×xх]\s*10\s*\^?\s*([+-]?\d+))?\s*(.*)$/.exec(text.normalize('NFKC').replace(/[−–—]/g, '-').trim());
	if (!m) return null;
	const value = Number(`${m[1]}${m[2].replace(/\s/g, '').replace(',', '.')}e${m[3] ?? 0}`);
	return Number.isFinite(value) ? { value, unit: m[4].trim(), power: m[3] !== undefined } : null;
};
const LOOKALIKE: Record<string, string> = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х' };
const WORDS: Record<string, string> = { час: 'ч', часа: 'ч', часов: 'ч', сек: 'с', раза: 'раз', руб: '₽', рублей: '₽', '°': '°с' };
/** One spelling for «Н·м» and «Нм», «м/с²» and «м/с2», «Н» and a Latin «H». The case matters only in a first «м»: мДж and МДж differ. */
const plainUnit = (unit: string): string => {
	const letters = [...unit.normalize('NFKC').replace(/[−–]/g, '-').replace(/[\s.·⋅•*^]/g, '')];
	const small = letters.map((l) => LOOKALIKE[l.toLowerCase()] ?? l.toLowerCase()).join('');
	return /^[MМ]/.test(letters.join('')) && /^м[а-я]/.test(small) ? `М${small.slice(1)}` : (WORDS[small] ?? small);
};
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(b));

/** The angle between two directions that repeat after `period` degrees. */
export const apart = (a: number, b: number, period = 360): number => {
	const d = (((a - b) % period) + period) % period;
	return Math.min(d, period - d);
};

export type Given =
	| { kind: 'number'; text: string }
	| { kind: 'option'; index: number }
	| { kind: 'arrow'; at: string | null; dir: Dir | null }
	| { kind: 'order' | 'pick'; ids: string[] }
	| { kind: 'turn'; angle: number | null };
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
		if (r.exponent && n.power) return { result: 'unfinished', keys: ['power'] };
		if (n.unit && plainUnit(n.unit) !== plainUnit(r.unit)) return { result: 'unfinished', keys: ['unit'] };
		if (near(n.value, r.value, r.tol)) return right;
		// a trap far below the answer is as narrow as it is small: its hint must not catch other numbers; of two traps the nearer one counts
		const caught = r.traps.map((t, i) => ({ t, i })).filter(({ t }) => near(n.value, t, r.value ? r.tol * Math.min(1, Math.abs(t / r.value)) : r.tol));
		caught.sort((a, b) => Math.abs(n.value - a.t) - Math.abs(n.value - b.t));
		return { result: 'wrong', keys: caught.length ? [`trap${caught[0].i}`] : [] };
	}
	if (r.kind === 'option' && given.kind === 'option') return given.index === r.right ? right : { result: 'wrong', keys: [`option${given.index}`] };
	if (r.kind === 'arrow' && given.kind === 'arrow') {
		if (!given.at || !given.dir) return { result: 'unfinished', keys: ['empty'] };
		if (given.at !== r.at) return { result: 'wrong', keys: [`point:${given.at}`] };
		return given.dir === r.dir ? right : { result: 'wrong', keys: [`dir:${given.dir}`] };
	}
	if (r.kind === 'order' && given.kind === 'order') {
		if (given.ids.length < r.right.length) return { result: 'unfinished', keys: ['empty'] };
		const i = given.ids.findIndex((id, k) => id !== r.right[k]);
		if (i < 0) return right;
		const reversed = given.ids.every((id, k) => id === r.right[r.right.length - 1 - k]);
		return { result: 'wrong', keys: [...(reversed ? ['reverse'] : []), `item:${given.ids[i]}`] };
	}
	if (r.kind === 'pick' && given.kind === 'pick') {
		if (!given.ids.length || (r.exact && given.ids.length !== r.right.length)) return { result: 'unfinished', keys: ['empty'] };
		const extra = given.ids.filter((id) => !r.right.includes(id));
		if (extra.length) return { result: 'wrong', keys: extra.map((id) => `item:${id}`) };
		return given.ids.length === r.right.length ? right : { result: 'wrong', keys: ['missing'] };
	}
	if (r.kind === 'turn' && given.kind === 'turn') {
		if (given.angle === null) return { result: 'unfinished', keys: ['empty'] };
		const close = (to: number) => apart(given.angle!, to, r.period) <= r.tol + 1e-9;
		if (close(r.value)) return right;
		const i = r.traps.findIndex(close);
		return { result: 'wrong', keys: i < 0 ? [] : [`trap${i}`] };
	}
	throw new Error(`itask: an answer «${given.kind}» to a question «${r.kind}»`);
};

/** The case to go to next: the first unsolved one after `from`, round the end; −1 when all are solved. */
export const nextCase = (from: number, count: number, solved: ReadonlySet<number>): number => {
	for (let i = 1; i <= count; i++) if (!solved.has((from + i) % count)) return (from + i) % count;
	return -1;
};

/** Does a part of the drawing with this data-when («1», «0.hint», several with spaces) belong to question `q` in `state`? */
export type State = 'ask' | 'hint' | 'done';
const STATES: State[] = ['ask', 'hint', 'done'];
export const shows = (when: string, q: number, state: State): boolean =>
	when.split(' ').some((w) => {
		const [n, from = 'ask'] = w.split('.');
		return Number(n) === q && STATES.indexOf(state) >= STATES.indexOf(from as State);
	});
