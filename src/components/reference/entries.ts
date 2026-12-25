/**
 * What the window «Справочные материалы» beside a task holds (window.ts): the tables without the lists of the exams, whose numbers differ a
 * little, and one entry of the search for every quantity of every row. Made at build time into /spravochnik/tablicy.json
 * (src/pages/spravochnik/tablicy.json.ts); the sources of the values stay with us.
 */
import { TABLES, TOPICS } from '../../data/reference/index.ts';
import type { RefTable } from '../../data/reference/types.ts';
import { markup, letter, rowName, tableHtml, value } from './render.ts';
import { simple, type Entry } from './search.ts';

export interface WindowTable {
	id: string;
	title: string;
	topic: string;
	frame: string;
	html: string;
	note: string;
}
export interface WindowData {
	topics: { id: string; title: string }[];
	tables: WindowTable[];
	entries: Entry[];
}

/** Columns whose title says nothing about the quantity: the row does. */
const BARE = new Set(['Значение', 'Для задач', 'Множитель', 'В единицах СИ']);
/** Other words for the same thing, by the name of the row. */
const ALSO: Record<string, string> = {
	'элементарный заряд': 'заряд электрона протона',
	'ускорение свободного падения на Земле': 'g',
	'скорость света в вакууме': 'скорость света',
	'постоянная Авогадро': 'число Авогадро',
	'абсолютный нуль температуры': 'ноль по Цельсию',
	'нормальное атмосферное давление': 'атмосфера воздуха',
	'коэффициент в законе Кулона': 'постоянная Кулона',
	'среднее расстояние от Земли до Солнца': 'астрономическая единица орбиты',
	'оборот Луны вокруг Земли': 'период обращения Луны месяц',
	'оборот Земли вокруг Солнца': 'период обращения Земли год',
	'оборот Земли вокруг оси': 'сутки период вращения Земли',
	'1 л': 'литр',
	'1 т': 'тонна',
	'1 сут': 'сутки',
	'1 атм': 'атмосфера',
	'1 мм рт. ст.': 'миллиметр ртутного столба',
	'1 л. с.': 'лошадиная сила',
	'1 кВт·ч': 'киловатт час',
	'1 кал': 'калория',
	'1 эВ': 'электронвольт',
	'1 а. е. м.': 'атомная единица массы',
	'1 рад': 'радиан',
	'1°': 'градус',
	'1 а. е.': 'астрономическая единица',
	'1 св. год': 'световой год',
	'1 пк': 'парсек',
};
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const lower = (s: string) => (/^[А-ЯA-Z][а-яa-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** The unit after the number: «8900 кг/м³», «1,7·10⁻⁸ Ом·м», «60°». */
const withUnit = (v: string, unit?: string) => value(v) + (unit ? (unit.startsWith('10') ? '·' : unit === '°' ? '' : '\u00a0') + value(unit) : '');

const entriesOf = (t: RefTable, index: number): Entry[] => {
	// a table of two entrances is found as a whole
	if (t.id === 'psihrometr') return [{ t: index, label: '', value: '', n: '', q: 'психрометр относительная влажность воздуха' }];
	const [, sign, unit] = t.head.match(/^([tp]), (.+)$/) ?? []; // rows by temperature or by pressure
	const trig = t.columns[0].title === 'sin';
	const bodies = t.head === 'Величина' && t.columns.length > 1; // the rows are quantities, the columns bodies
	return t.rows.flatMap((r) => {
		const quantities = new Map<string, { symbol?: string; values: string[] }>();
		const letterOf = t.columns[0].letters ? r.values[0] : undefined;
		t.columns.forEach((c, x) => {
			const v = r.values[x];
			if (c.text || !v || v === '—' || c.title === 'Точнее') return;
			const q = quantities.get(c.title) ?? { symbol: c.symbol ?? letterOf, values: [] };
			q.values.push((letterOf && !letterOf.includes('=') ? `${letter(letterOf)} = ` : '') + withUnit(v, r.unit ?? c.unit));
			quantities.set(c.title, q);
		});
		const plain = r.name + (r.detail ? ` (${r.detail})` : '');
		const name = sign ? `<i>${sign}</i> = ${withUnit(r.name, unit)}` : upper(rowName(r));
		return [...quantities].map(([title, { symbol, values }]) => ({
			t: index,
			label: trig ? `${title} ${rowName(r)}` : bodies ? `${title}: ${rowName(r)}` : BARE.has(title) ? name : `${name}: ${lower(markup(title))}`,
			value: values.join('; '),
			n: simple(`${bodies ? title : plain} ${(r.keys ?? []).join(' ')} ${ALSO[r.name] ?? ''}`),
			q: simple(bodies ? r.name : BARE.has(title) ? '' : title),
			r: rowName(r),
			...(symbol && { s: symbol.replace(/_.*$/, '') }),
		}));
	});
};

export const windowData = (): WindowData => {
	const tables = TABLES.filter((t) => t.topic !== 'ege' && t.topic !== 'oge');
	const stacks = (t: RefTable) => t.rows.some((r) => r.unit) && Boolean(t.columns[0].letters || (t.columns.length === 2 && t.columns[0].text));
	return {
		topics: TOPICS.filter((x) => tables.some((t) => t.topic === x.id)),
		tables: tables.map((t) => ({
			id: t.id,
			title: t.title,
			topic: t.topic,
			frame: [t.wide && 'rf-frame--wide', t.tall && 'rf-frame--tall', stacks(t) && 'rf-frame--stack'].filter(Boolean).join(' '),
			html: tableHtml(t),
			note: t.note ? markup(t.note) : '',
		})),
		entries: tables.flatMap(entriesOf),
	};
};
