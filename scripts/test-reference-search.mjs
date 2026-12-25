/** What a pupil may type into the window «Справочные материалы» beside a task (src/components/reference/). Run: node scripts/test-reference-search.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TABLES } from '../src/data/reference/index.ts';
import { PROBLEMS } from '../src/data/reference/problems.ts';
import { windowData } from '../src/components/reference/entries.ts';
import { alike, find } from '../src/components/reference/search.ts';

const data = windowData();
const titles = data.tables.map((t) => t.title);
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\u00a0/g, ' ');
const ask = (q) => find(data.entries, titles, q);
/** The first result of a question, and how many there may be. */
const first = (q, label, value, most = 3) => {
	const { entries } = ask(q);
	assert.ok(entries.length, `«${q}»: nothing found`);
	assert.equal(plain(entries[0].label), label, `«${q}»`);
	assert.ok(plain(entries[0].value).includes(value), `«${q}»: ${plain(entries[0].value)}, not ${value}`);
	assert.ok(entries.length <= most, `«${q}»: ${entries.length} results`);
};
const tables = (q, ...expected) => assert.deepEqual(ask(q).tables.map((i) => data.tables[i].id), expected, `«${q}»`);

// a substance and a quantity, in any case and any order; words of a question do not disturb
first('молярная масса аргона', 'Аргон: молярная масса', '40 г/моль', 1);
first('чему равна молярная масса гелия', 'Гелий: молярная масса', '4 г/моль', 1);
first('гелий молярная масса', 'Гелий: молярная масса', '4 г/моль', 1);
first('плотность меди', 'Медь: плотность', '8900', 1);
first('плотность мёда', 'Мёд: плотность', '1350', 1);
first('температура плавления льда', 'Лёд: температура плавления', '0', 1);
first('удельная теплоемкость алюминия', 'Алюминий: удельная теплоёмкость', '920', 1);
first('сопротивление медного провода', 'Медь: удельное сопротивление', '0,017');
first('скорость звука в воде', 'Вода: скорость звука', '1483');
first('показатель преломления стекла', 'Стекло: показатель преломления', '1,5', 1);
first('работа выхода цезия', 'Цезий: работа выхода', '1,8', 1);
first('период полураспада урана-238', 'Уран-238: период полураспада', '4,5');
// constants, bodies, units, angles
first('заряд электрона', 'Элементарный заряд', '1,6', 1);
first('масса электрона', 'Электрон: масса', '9,11', 1);
first('постоянная больцмана', 'Постоянная Больцмана', '1,38');
first('скорость света', 'Скорость света в вакууме', '3·10', 1);
first('g на луне', 'Луна: ускорение свободного падения', '1,6');
first('масса солнца', 'Солнце: масса', '1,99', 1);
first('расстояние до луны', 'Среднее расстояние от Земли до Луны', '3,844', 1);
first('электронвольт', '1 эВ', '1,6', 1);
first('мега', 'Мега', '10', 1);
first('синус 30', 'sin 30°', '1/2');
first('плотность насыщенного пара 20', 't = 20 °C: плотность', '17,3', 1);
// a word half typed, a letter
first('арг', 'Аргон: плотность', '1,78', 8);
assert.ok(ask('g').entries.length > 5);
// a quantity alone names its tables, nonsense nothing
tables('молярная масса', 'molyarnaya-massa');
tables('удельная теплота сгорания', 'teplota-sgoraniya');
tables('влажность воздуха', 'psihrometr');
assert.ok(ask('плотность').tables.length >= 3 && !ask('плотность').entries.length);
assert.deepEqual(ask('абракадабра'), { entries: [], tables: [], near: false });
// forms of one word, and words that only look alike
for (const [a, b] of [['аргона', 'аргон'], ['массы', 'масса'], ['воды', 'вода'], ['газов', 'газ'], ['плавления', 'плавление']]) assert.ok(alike(a, b), `${a} ~ ${b}`);
for (const [a, b] of [['масса', 'масло'], ['медь', 'мед'], ['кислород', 'кислота'], ['вода', 'водород'], ['теплота', 'теплоемкость'], ['мега', 'мед']]) assert.ok(!alike(a, b), `${a} ≠ ${b}`);
// no entry without a value, no table twice
assert.ok(data.entries.every((e) => !e.label || (e.value && e.n)));
assert.equal(new Set(data.tables.map((t) => t.id)).size, data.tables.length);
// the tables at the problems of a chapter: the chapter has this section, the tables exist
for (const [chapter, ids] of Object.entries(PROBLEMS)) {
	const text = readFileSync(new URL(`../src/content/docs/uchebnik/${chapter}.mdx`, import.meta.url), 'utf8');
	assert.match(text, /^## Задачи$/m, chapter);
	for (const id of ids) assert.ok(TABLES.some((t) => t.id === id), `${chapter}: ${id}`);
}

console.log(`reference search: all questions answered as expected (${data.tables.length} tables, ${data.entries.length} entries)`);
