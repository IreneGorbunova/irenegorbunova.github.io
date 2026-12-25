/**
 * The search of the window «Справочные материалы» beside a task (window.ts). No DOM here: scripts/test-reference-search.mjs runs it in Node.
 * A pupil types what is needed in plain words, in any case: «молярная масса аргона», «плотность меди», «заряд электрона», «g на луне».
 */
export interface Entry {
	/** the index of its table */
	t: number;
	/** «Аргон: молярная масса» */
	label: string;
	/** the value with its unit, HTML */
	value: string;
	/** the words of the row: the substance, the body, the constant */
	n: string;
	/** the words of the quantity, the title of the column */
	q: string;
	/** the letter of the quantity as typed: «g», «M», «ρ» */
	s?: string;
	/** the first cell of its row, HTML: the table opens at it */
	r?: string;
}

export const simple = (s: string) =>
	s
		.toLowerCase()
		.replace(/ё/g, 'е')
		.replace(/(\d),(?=\d)/g, '$1.')
		.replace(/([а-яa-z])-(?=\d)/g, '$1 ')
		.replace(/[^a-zа-яα-ω\d.+−-]+/g, ' ')
		.replace(/(^| )[.−-]+(?= |$)/g, '$1')
		.trim();

/** Words of a question that say nothing about what is looked for. */
const EMPTY = new Set('а в во г для до и из к как какая какие какова каков какое какой ко на найти найдите о об от по при равен равна равно равны с со сколько таблица таблицы у чему чем что это'.split(' '));
/** Forms that lose a vowel, things made of a substance, other names: the word → the word of the tables. */
const FORMS: [RegExp, string][] = [
	[/^(льд|ледян)/, 'лед'],
	[/^(меди|медью|медн.*)$/, 'медь'],
	[/^мед(а|ом|у)$/, 'мед'],
	[/^железн/, 'железо'],
	[/^стальн/, 'сталь'],
	[/^алюминиев/, 'алюминий'],
	[/^свинц/, 'свинец'],
	[/^золот/, 'золото'],
	[/^серебр/, 'серебро'],
	[/^латунн/, 'латунь'],
	[/^чугунн/, 'чугун'],
	[/^стеклянн/, 'стекло'],
	[/^деревянн/, 'дерево'],
	[/^ноль|^ноля$/, 'нуль'],
	[/^синус/, 'sin'],
	[/^косинус/, 'cos'],
	[/^(тангенс|tan$)/, 'tg'],
];
const lemma = (w: string) => FORMS.find(([r]) => r.test(w))?.[1] ?? w;

const common = (a: string, b: string) => {
	let i = 0;
	while (i < a.length && a[i] === b[i]) i++;
	return i;
};
/** Two forms of one word: «аргона» and «аргон», «массы» and «масса», but not «масса» and «масло», «медь» and «мёд». */
export const alike = (a: string, b: string): boolean => {
	if (/\d/.test(a + b) || `${a}ь` === b || `${b}ь` === a) return false;
	const [short, long] = [Math.min(a.length, b.length), Math.max(a.length, b.length)];
	const k = common(a, b);
	return short > 2 && k >= short - (short > 7 ? 3 : short > 5 ? 2 : short > 3 ? 1 : 0) && long - k <= 2;
};
/** How well a word of the question fits a word of the entry: the same 3, a form of it 2, its beginning 1. */
const fit = (w: string, v: string) => (w === v ? 3 : alike(w, v) ? 2 : w.length > 1 && !/\d/.test(w) && v.startsWith(w) ? 1 : 0);
const best = (w: string, words: string[]) => words.reduce((m, v) => Math.max(m, fit(w, v)), 0);

export interface Found {
	entries: Entry[];
	/** tables that the question names as a whole («плотность»), by index */
	tables: number[];
	/** not every word was found */
	near: boolean;
}

export const find = (all: Entry[], titles: string[], query: string): Found => {
	const none: Found = { entries: [], tables: [], near: false };
	const raw = query.trim();
	// a letter alone is a quantity: «g», «k», «ρ»
	if ([...raw].length === 1) return { ...none, entries: all.filter((e) => e.s === raw) };
	const words = simple(raw)
		.split(' ')
		.map(lemma)
		.filter((w) => w && !EMPTY.has(w));
	if (!words.length || raw.length < 2) return none;
	const heads = titles.map((x) => simple(x).split(' '));
	const parts = all.map((e) => ({ e, n: e.n.split(' '), q: e.q.split(' '), t: heads[e.t] }));
	// the beginning of a word counts only while no whole word fits: «арг» finds argon
	const whole = words.map((w) => parts.some(({ n, q, t }) => [n, q, t].some((x) => best(w, x) > 1)));
	const scored = parts.map(({ e, n, q, t }) => {
		let hits = 0;
		let named = 0;
		let score = 0;
		words.forEach((w, i) => {
			const symbol = w.length === 1 && e.s?.toLowerCase() === w;
			const [inName, inQuantity, inTitle] = [best(w, n), best(w, q), best(w, t)];
			if (!symbol && Math.max(inName, inQuantity, inTitle) < (whole[i] ? 2 : 1)) return;
			hits++;
			if (inName && inName >= inQuantity && !symbol) named++;
			// a word of the title alone says little: «масса» in «Масса и энергия покоя частиц» stands beside both quantities
			score += symbol ? 3 : Math.max(inName && inName + 0.5, inQuantity, inTitle / 3);
		});
		// among equals the shorter name comes first: «вода» before «вода морская»
		return { e, hits, named, score: score - n.length * 0.05 };
	});
	const most = Math.max(...scored.map((x) => x.hits));
	if (!most) return none;
	const hit = scored.filter((x) => x.hits === most).sort((a, b) => b.score - a.score);
	const near = most < words.length * 0.6;
	const named = hit.filter((x) => x.named);
	// only quantities were named: whole tables
	if (!named.length) return { ...none, tables: [...new Set(hit.filter((x) => x.score > hit[0].score - 1.4).map((x) => x.e.t))], near };
	return { ...none, entries: named.filter((x) => x.score > named[0].score - 1.4).map((x) => x.e), near };
};
