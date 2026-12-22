// Checks the tables of «Справочные материалы» (src/data/reference/): node scripts/check-reference.mjs
//
// 1. The data themselves (an error, exit code 1): ids, cells per row, readable numbers, sources, links to chapters.
// 2. Arithmetic (an error): what can be computed is computed again — sines, units, constants, molar masses,
//    electrochemical equivalents, saturated vapour, gas densities, planets.
// 3. The chapters (a report, exit code 0): every table and every constant of the chapters and models listed in CHAPTERS
//    and MODELS is compared with the page. A chapter value that is the page value rounded, or the reverse, agrees.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { psat, tSat } from '../src/components/ch/nasyshchennyy-par/psat.ts';
import { PSY, PSY_ROWS, RHO0, T_MIN } from '../src/components/ch/vlazhnost/data.ts';
import { toNumber } from '../src/data/reference/format.ts';
import { TABLES, TOPICS } from '../src/data/reference/index.ts';
import { SOURCES } from '../src/data/reference/sources.ts';

// The code of the chapters imports without «.ts», as Vite allows; Node needs the extension.
registerHooks({
	resolve: (specifier, context, next) => {
		try {
			return next(specifier, context);
		} catch (problem) {
			if (specifier.startsWith('.')) return next(`${specifier}.ts`, context);
			throw problem;
		}
	},
});
const { RHO_SAT_TABLE } = await import('../src/components/ch/isparenie-i-kipenie/physics.ts');

const SRC = join(dirname(fileURLToPath(import.meta.url)), '../src');
const DOCS = join(SRC, 'content/docs/uchebnik');
const read = (/** @type {string} */ path) => readFileSync(join(SRC, path), 'utf8');

let errors = 0;
const error = (/** @type {string} */ text) => {
	errors += 1;
	console.log(`  ОШИБКА ${text}`);
};

const table = (/** @type {string} */ id) => {
	const found = TABLES.find((t) => t.id === id);
	if (!found) throw new Error(`no table ${id}`);
	return found;
};
/** The first number of a cell: «≈ 0,278», «88 сут», «1/2 = 0,5» → the number after the last sign of equality. */
const lead = (/** @type {string} */ cell) => {
	const s = cell.split(/[=≈]/).at(-1)?.trim() ?? '';
	const whole = toNumber(s);
	return Number.isNaN(whole) ? toNumber(s.split(' ')[0]) : whole;
};
/** Value of a page cell by the name (or a search key) of its row. */
const cell = (/** @type {string} */ id, /** @type {string} */ name, column = 0, detail = '') => {
	const rows = table(id).rows.filter((r) => (r.detail ?? '').includes(detail));
	const row = rows.find((r) => r.name === name) ?? rows.find((r) => r.keys?.includes(name));
	return row?.values[column];
};

// ---------------------------------------------------------------------------------------------------------- 1. the data
console.log('1. Данные');
{
	const ids = new Set();
	const topics = new Set(TOPICS.map((t) => t.id));
	const slugs = new Map();
	for (const t of TABLES) {
		if (ids.has(t.id)) error(`${t.id}: повтор id`);
		ids.add(t.id);
		if (!topics.has(t.topic)) error(`${t.id}: нет темы ${t.topic}`);
		const exam = t.topic === 'ege' || t.topic === 'oge';
		const computed = t.sources.some((s) => s.id === 'computed');
		if (t.sources.length < (exam || computed ? 1 : 2)) error(`${t.id}: меньше двух источников`);
		for (const s of t.sources) if (!(s.id in SOURCES)) error(`${t.id}: нет источника ${s.id}`);
		const names = new Set();
		for (const r of t.rows) {
			const key = `${r.name}|${r.detail ?? ''}|${r.unit ?? ''}`;
			if (names.has(key)) error(`${t.id}: повтор строки ${key}`);
			names.add(key);
			if (r.values.length !== t.columns.length) error(`${t.id}: ${r.name}: ${r.values.length} ячеек, столбцов ${t.columns.length}`);
			r.values.forEach((v, i) => {
				if (!v || t.columns[i].text || !(t.columns[i].unit || r.unit)) return;
				if (v.split('–').some((part) => Number.isNaN(lead(part))) && !/мин/.test(v)) error(`${t.id}: ${r.name}: не число «${v}»`);
			});
		}
		for (const link of t.links) {
			const [slug, anchor] = link.split('#');
			const file = join(DOCS, `${slug}.mdx`);
			if (!existsSync(file)) {
				error(`${t.id}: нет главы ${slug}`);
				continue;
			}
			if (!slugs.has(slug)) {
				const slugger = new GithubSlugger();
				const text = readFileSync(file, 'utf8');
				if (/^draft: true/m.test(text)) error(`${t.id}: глава ${slug} скрыта`);
				slugs.set(slug, new Set([...text.matchAll(/^#{2,3} (.+)$/gm)].map((m) => slugger.slug(m[1]))));
			}
			if (!slugs.get(slug).has(anchor)) error(`${t.id}: в главе ${slug} нет раздела #${anchor}`);
		}
	}
	const rows = TABLES.reduce((sum, t) => sum + t.rows.length, 0);
	console.log(`  таблиц ${TABLES.length}, строк ${rows}`);
}

// ------------------------------------------------------------------------------------------------------- 2. arithmetic
console.log('2. Пересчёт');
{
	let compared = 0;
	/** `printed` must be `exact` rounded to the printed digits; `slack` — allowed units of the last digit. */
	const same = (/** @type {string} */ what, /** @type {string | undefined} */ printed, /** @type {number} */ exact, slack = 0.51) => {
		compared += 1;
		const value = printed === undefined ? NaN : lead(printed);
		const text = (printed ?? '').split(/[=≈]/).at(-1)?.trim() ?? '';
		const digits = (text.match(/^−?[\d ]+(?:,(\d+))?/)?.[1] ?? '').length;
		const power = Number(text.match(/10\^\{?([−\d]+)/)?.[1].replace('−', '-') ?? 0);
		const zeros = digits || power ? 0 : (text.match(/^[\d ]*[1-9]( ?0+)$/)?.[1].replace(/ /g, '').length ?? 0);
		const step = 10 ** (power - digits + zeros);
		if (!(Math.abs(value - exact) <= slack * step)) error(`${what}: напечатано ${printed}, получается ${exact.toPrecision(6)}`);
	};

	const deg = Math.PI / 180;
	for (const id of ['ugly', 'sinusy'])
		for (const r of table(id).rows) {
			const a = Number.parseInt(r.name, 10) * deg;
			same(`sin ${r.name}`, r.values[0], Math.sin(a));
			same(`cos ${r.name}`, r.values[1], Math.cos(a));
			if (r.name !== '90°') same(`tg ${r.name}`, r.values[2], Math.tan(a));
		}

	const [c, G, h, e, k, NA] = [299792458, 6.6743e-11, 6.62607015e-34, 1.602176634e-19, 1.380649e-23, 6.02214076e23];
	const [eps0, mu0, me, mp, mn, u] = [8.8541878188e-12, 1.25663706127e-6, 9.1093837139e-31, 1.67262192595e-27, 1.67492750056e-27, 1.66053906892e-27];
	const ly = c * 365.25 * 86400;
	const au = 1.495978707e11;
	/** @type {[string, string, number][]} */
	const constants = [
		['гравитационная постоянная', '', G], ['скорость света в вакууме', '', c], ['постоянная Авогадро', '', NA],
		['постоянная Больцмана', '', k], ['универсальная газовая постоянная', '', k * NA], ['элементарный заряд', '', e],
		['коэффициент в законе Кулона', '', 1 / (4 * Math.PI * eps0)], ['электрическая постоянная', '', eps0], ['магнитная постоянная', '', mu0],
		['постоянная Фарадея', '', e * NA], ['постоянная Планка', 'Дж·с', h], ['постоянная Планка', 'эВ·с', h / e],
		['постоянная Стефана — Больцмана', '', (2 * Math.PI ** 5 * k ** 4) / (15 * h ** 3 * c ** 2)],
		['постоянная Ридберга', '', (me * e ** 4) / (8 * eps0 ** 2 * h ** 3 * c)], ['нормальное атмосферное давление', '', 101325],
	];
	for (const [name, unit, exact] of constants) {
		const r = table('konstanty').rows.find((x) => x.name === name && (!unit || x.unit === unit));
		same(`${name}, для задач`, r?.values[1], exact, name.includes('давление') ? 1.4e4 : 0.51);
		same(`${name}, точнее`, r?.values[2], exact);
	}
	/** @type {[string, number][]} */
	const units = [
		['1 км/ч', 1 / 3.6], ['1 м/с', 3.6], ['1 сут', 86400], ['1 год', 365.25 * 86400], ['1 мм рт. ст.', 101325 / 760], ['1 л. с.', 75 * 9.80665],
		['1 кВт·ч', 3.6e6], ['1 кал', 4.1868], ['1 эВ', e], ['1 а. е. м.', u], ['1 рад', 1 / deg], ['1°', deg], ['1 а. е.', au], ['1 св. год', ly],
		['1 пк', au / Math.tan(deg / 3600)],
	];
	for (const [name, exact] of units) same(name, cell('edinicy', name), exact);
	/** @type {[string, number][]} */
	const particles = [['электрон', me], ['протон', mp], ['нейтрон', mn], ['ядро дейтерия', 3.3435837768e-27], ['ядро гелия', 6.644657345e-27]];
	for (const [name, m] of particles) {
		same(`${name}, кг`, cell('chasticy', name, 1), m);
		same(`${name}, а. е. м.`, cell('chasticy', name, 2), m / u);
		same(`${name}, МэВ`, cell('chasticy', name, 3), (m * c ** 2) / e / 1e6);
	}

	/** Atomic masses (IUPAC), г/моль. */
	const A = { H: 1.008, He: 4.0026, C: 12.011, N: 14.007, O: 15.999, Ne: 20.18, Na: 22.99, Al: 26.982, Cl: 35.45, Ar: 39.95, Cr: 51.996, Fe: 55.845, Ni: 58.693, Cu: 63.546, Zn: 65.38, Kr: 83.798, Ag: 107.868, Sn: 118.71, Xe: 131.29, Au: 196.967, Pb: 207.2 };
	const mass = (/** @type {string} */ formula) => [...formula.matchAll(/([A-Z][a-z]?)(?:_(\d))?/g)].reduce((sum, m) => sum + A[/** @type {keyof typeof A} */ (m[1])] * Number(m[2] ?? 1), 0);
	for (const r of table('molyarnaya-massa').rows) if (r.values[0] !== '—') same(`M ${r.values[0]}`, r.values[2], mass(r.values[0]), r.values[2].includes(',') ? 1 : 0.51);
	for (const r of table('elektrohimicheskie-ekvivalenty').rows) {
		const [, element, charge] = r.values[0].match(/^([A-Z][a-z]?)\^\{?(\d?)/) ?? [];
		same(`k ${r.values[0]}`, r.values[1], (A[/** @type {keyof typeof A} */ (element)] / (Number(charge || 1) * e * NA)) * 1000, 1);
	}
	// Gas densities at 0 °C and 101 325 Па: M / 22,414 л; heavy gases are 1–3 % denser than ideal.
	for (const r of table('plotnost-gazov').rows) {
		const M = cell('molyarnaya-massa', r.name, 2);
		if (!M || r.detail || r.name === 'водяной пар') continue;
		const ideal = lead(M) / 22.414;
		compared += 1;
		if (Math.abs(lead(r.values[0]) / ideal - 1) > 0.035) error(`плотность газа ${r.name}: ${r.values[0]}, у идеального газа ${ideal.toFixed(3)}`);
	}

	// Saturated vapour: IAPWS-IF97 (above 0 °C the model of the chapter); the school tables differ by a unit of the last digit.
	for (const r of table('nasyshchennyy-par').rows) {
		const t = lead(r.name);
		const [kPa, mm, density] = r.values;
		if (t >= 0) same(`p насыщенного пара, ${t} °C`, kPa, psat(t), 1.2);
		if (t >= 0) same(`p насыщенного пара, ${t} °C, мм рт. ст.`, mm, (psat(t) * 760) / 101.325, 1.5);
		else same(`p насыщенного пара, ${t} °C, из мм рт. ст.`, kPa, (lead(mm) * 101.325) / 760, 1);
		if (t >= 31 && t < RHO_SAT_TABLE.length) same(`ρ насыщенного пара, ${t} °C`, density, RHO_SAT_TABLE[t], 1);
	}
	for (const r of table('kipenie-pri-davlenii').rows) {
		same(`${r.name} кПа в мм рт. ст.`, r.values[0], (lead(r.name) * 760) / 101.325);
		same(`кипение при ${r.name} кПа`, r.values[1], tSat(lead(r.name)));
	}
	for (const r of table('dliny-voln-cvetov').rows) {
		const nm = r.values[0].split('–').map(Number);
		r.values[1].split('–').forEach((v, i) => same(`частота, ${r.name}`, v, (3e8 / (nm[i] * 1e-9)) / 1e14));
	}

	// Planets: kilometres from astronomical units, density and g from mass and radius.
	const planets = table('planety').rows;
	const kg = (/** @type {import('../src/data/reference/types.ts').Row} */ r) => lead(r.values[4]);
	const earth = planets.find((r) => r.name === 'Земля');
	for (const r of planets) {
		const R = lead(r.values[3]) * 1000;
		same(`${r.name}: a`, r.values[1], (lead(r.values[0]) * au) / 1e9, 6);
		if (earth) same(`${r.name}: масса в массах Земли`, r.values[5], kg(r) / kg(earth), 1);
		same(`${r.name}: плотность`, r.values[6], kg(r) / ((4 / 3) * Math.PI * R ** 3), 1.6);
		const years = Math.sqrt(lead(r.values[0]) ** 3);
		same(`${r.name}: период`, r.values[2], r.values[2].includes('сут') ? years * 365.256 : years, r.name === 'Земля' ? 1 : 5);
	}
	for (const r of table('g-na-planetah').rows) same(`g: ${r.name} / Земля`, r.values[1], lead(r.values[0]) / 9.8, 1);
	const three = table('solnce-zemlya-luna').rows;
	three[0].values.forEach((radius, i) => {
		const [R, M] = [lead(radius), lead(three[1].values[i])];
		const name = ['Солнце', 'Земля', 'Луна'][i];
		same(`${name}: плотность`, three[2].values[i], M / ((4 / 3) * Math.PI * R ** 3), 1.6);
		same(`${name}: g`, three[3].values[i], (G * M) / R ** 2, 1);
		same(`${name}: первая космическая`, three[4].values[i], Math.sqrt((G * M) / R) / 1000, 1);
		same(`${name}: вторая космическая`, three[5].values[i], Math.sqrt((2 * G * M) / R) / 1000, 1);
	});
	console.log(`  сверено чисел: ${compared}`);
}

// ------------------------------------------------------------------------------------------------------- 3. the chapters
console.log('3. Главы и модели: чем отличаются от страницы');
let agreed = 0;
let differ = 0;
const absent = new Map();
const decimals = (/** @type {number} */ v) => (String(v).match(/\.(\d+)$/)?.[1] ?? '').length;
const rounded = (/** @type {number} */ fine, /** @type {number} */ rough) => {
	const d = decimals(rough);
	return d > 0 ? Math.abs(fine - rough) <= 0.5001 * 10 ** -d : false;
};
/** Equal, or one is the other rounded: to its printed decimals, to tens, or (masses of planets) to three digits. */
const agrees = (/** @type {number} */ a, /** @type {number} */ b) =>
	Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)) ||
	rounded(a, b) ||
	rounded(b, a) ||
	(a > 1000 && a % 10 === 0 && Math.round(b / 10) * 10 === a) ||
	(a > 1e20 && Math.abs(a / b - 1) < 0.002);

/** Names of the chapters → names of the page. */
const ALIAS = {
	'подсолнечное масло': 'масло подсолнечное', масло: 'масло подсолнечное', 'морская вода': 'вода морская', дрова: 'дрова', спиртовка: 'спирт', дерево: 'дерево',
	'пресная вода': 'вода', 'земля': 'Земля', 'луна': 'Луна', 'солнце': 'Солнце', 'меркурий': 'Меркурий', 'венера': 'Венера', 'марс': 'Марс',
	'юпитер': 'Юпитер', 'сатурн': 'Сатурн', 'нептун': 'Нептун',
};
/** @returns {string[]} */
const pageNames = (/** @type {string} */ raw, planets = false) =>
	raw
		.replace(/<[^>]+>|\*\*|&[a-z]+;/g, '')
		.replace(/\(.*?\)|, \d+ °C|сух(ой|ая|ие)/g, '')
		.split(',')
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean)
		.map((s) => (planets && s === 'уран' ? 'Уран' : (ALIAS[/** @type {keyof typeof ALIAS} */ (s)] ?? s)));

/** One chapter value against the page. */
const compare = (/** @type {string} */ where, /** @type {string} */ raw, /** @type {number} */ value, /** @type {{ id: string, column?: number, detail?: string, planets?: boolean }} */ to) => {
	if (Number.isNaN(value)) return;
	for (const name of pageNames(raw, to.planets)) {
		const printed = cell(to.id, name, to.column ?? 0, to.detail);
		if (printed === undefined) {
			const key = `${to.id}: ${name}`;
			absent.set(key, [...(absent.get(key) ?? []), `${where} (${value})`]);
			continue;
		}
		const ends = printed.split('–').map(lead);
		if (ends.length === 2 ? value >= Math.min(...ends) && value <= Math.max(...ends) : agrees(value, ends[0])) agreed += 1;
		else {
			differ += 1;
			console.log(`  ${where}: ${name} — ${String(value).replace('.', ',')}, на странице ${printed} [${to.id}]`);
		}
	}
};

/** TeX and HTML of a chapter cell → the notation of the page. */
const plain = (/** @type {string} */ s) =>
	s
		.replace(/\$|&nbsp;|~|\\,|\\text\{([^}]*)\}|\*\*/g, (m, text) => (m === '&nbsp;' || m === '~' ? ' ' : (text ?? '')))
		.replace(/\{,\}/g, ',')
		.replace(/\s*\\cdot\s*/g, '·')
		.trim();

/**
 * Markdown tables of chapters: the file, a word of the table's head, and the page column for each pair of columns
 * [name column, value column].
 * @type {{ file: string, head: string, map: [number, number, { id: string, column?: number, detail?: string, planets?: boolean }][] }[]}
 */
const CHAPTERS = [
	{ file: '7-klass/vzaimodeystvie-tel/inerciya-massa-plotnost', head: 'Плотность, кг/м³', map: [[0, 1, { id: 'DENSITY' }]] },
	{ file: '8-klass/teplovye-yavleniya/energiya-topliva', head: 'МДж/кг', map: [[0, 1, { id: 'teplota-sgoraniya' }], [0, 2, { id: 'teplota-sgoraniya', column: 1 }]] },
	{ file: '8-klass/agregatnye-sostoyaniya/plavlenie', head: 't_{пл}', map: [[0, 1, { id: 'temperatura-plavleniya' }], [2, 3, { id: 'temperatura-plavleniya' }]] },
	{ file: '8-klass/agregatnye-sostoyaniya/isparenie-i-kipenie', head: 't_{кип}', map: [[0, 1, { id: 'temperatura-kipeniya' }]] },
	{ file: '8-klass/agregatnye-sostoyaniya/isparenie-i-kipenie', head: 'L, Дж/кг', map: [[0, 1, { id: 'teplota-paroobrazovaniya' }]] },
	{ file: '8-klass/elektricheskie-yavleniya/sila-toka-napryazhenie-soprotivlenie', head: '\\rho', map: [[0, 1, { id: 'udelnoe-soprotivlenie' }], [2, 3, { id: 'udelnoe-soprotivlenie' }]] },
	{ file: '8-klass/svetovye-yavleniya/prelomlenie-sveta', head: '| n |', map: [[0, 1, { id: 'pokazatel-prelomleniya' }]] },
	{ file: '9-klass/elektromagnitnoe-pole/elektromagnitnye-volny-svet', head: 'Длина волны, нм', map: [[0, 1, { id: 'dliny-voln-cvetov' }]] },
	{ file: '10-klass/elektrodinamika/tok-v-sredah', head: 'Электрохимический эквивалент', map: [[0, 1, { id: 'elektrohimicheskie-ekvivalenty', column: 1 }]] },
	{ file: '7-klass/vvedenie/fizicheskie-velichiny', head: 'Приставка', map: [[0, 2, { id: 'pristavki', column: 1 }]] },
	{
		file: '11-klass/stroenie-vselennoy/solnechnaya-sistema',
		head: 'Планета',
		map: [[0, 1, { id: 'planety', column: 0, planets: true }], [0, 2, { id: 'planety', column: 2, planets: true }], [0, 4, { id: 'planety', column: 5, planets: true }]],
	},
];
/** Density stands on three page tables: a name is looked for in solids, then gases, then liquids (the page also has liquid air). */
const densityTable = (/** @type {string} */ raw) =>
	['plotnost-tverdyh-tel', 'plotnost-gazov', 'plotnost-zhidkostey'].find((id) => pageNames(raw).some((n) => cell(id, n) !== undefined)) ?? 'plotnost-tverdyh-tel';
const target = (/** @type {{ id: string, column?: number }} */ to, /** @type {string} */ raw) => {
	if (to.id === 'DENSITY') return { ...to, id: densityTable(raw) };
	if (to.id === 'HEAT') {
		const id = ['teploemkost-tverdyh-tel', 'teploemkost-zhidkostey', 'teploemkost-gazov'].find((t) => pageNames(raw).some((n) => cell(t, n) !== undefined));
		return { ...to, id: id ?? 'teploemkost-tverdyh-tel' };
	}
	return to;
};

for (const spec of CHAPTERS) {
	const blocks = read(`content/docs/uchebnik/${spec.file}.mdx`).split(/\n(?!\|)/).map((b) => b.split('\n').filter((l) => l.startsWith('|')));
	const block = blocks.find((b) => b.length > 2 && plain(b[0]).includes(spec.head));
	if (!block) {
		error(`в главе ${spec.file} нет таблицы «${spec.head}»`);
		continue;
	}
	for (const line of block.slice(2)) {
		const cells = line.split('|').slice(1, -1).map(plain);
		for (const [nameAt, valueAt, to] of spec.map) {
			const parts = (cells[valueAt] ?? '').replace(/\s*мг\/Кл/, '').split('–');
			for (const part of parts) if (cells[nameAt]) compare(`${spec.file}, таблица`, cells[nameAt], lead(part), target(to, cells[nameAt]));
		}
	}
}

/**
 * Constants in the code of models: `item` finds the entries (group 1 — the name, group 2 — the value; «е6» is written in `scale`).
 * @type {{ file: string, item: RegExp, to: { id: string, column?: number, detail?: string, planets?: boolean }, scale?: number, only?: RegExp }[]}
 */
const N = String.raw`(-?[\d.]+(?:e[-+]?\d+)?)`;
const named = (/** @type {string} */ field, name = 'name') => new RegExp(`${name}: '([^']+)'[^\\n]*?\\b${field}: '?${N.replace('[\\d.]', '[\\d.,−]')}`, 'g');
const MODELS = [
	{ file: 'arhimedova-sila/physics.ts', item: named('rho'), to: { id: 'DENSITY' } },
	{ file: 'inerciya-massa-plotnost/LayersLab.astro', item: named('rho'), to: { id: 'DENSITY' } },
	{ file: 'arhimedova-sila/SinkFloatQuiz.astro', item: /\bl: '([^']+)'[^\n]*?rhoL: (\d+)/g, to: { id: 'DENSITY' } },
	{ file: 'kolichestvo-teploty/kt.ts', item: named('rho'), to: { id: 'DENSITY' } },
	{ file: 'kolichestvo-teploty/kt.ts', item: named('c'), to: { id: 'HEAT' } },
	{ file: 'kolichestvo-teploty/HeatTable.astro', item: /\['([^']+)', '[^']+', (\d+)\]/g, to: { id: 'HEAT' } },
	{ file: 'vnutrennyaya-energiya/rod.ts', item: named('rho'), to: { id: 'DENSITY' } },
	{ file: 'vnutrennyaya-energiya/rod.ts', item: named('c'), to: { id: 'HEAT' } },
	{ file: 'energiya-topliva/FuelLab.astro', item: named('q'), to: { id: 'teplota-sgoraniya' }, scale: 1e7 },
	{ file: 'teplovye-dvigateli/EfficiencyCalc.astro', item: named('q'), to: { id: 'teplota-sgoraniya' } },
	{ file: 'plavlenie/LambdaCalc.astro', item: named('l'), to: { id: 'teplota-plavleniya' }, scale: 1e5 },
	{ file: 'plavlenie/LambdaCalc.astro', item: named('tm'), to: { id: 'temperatura-plavleniya' } },
	{ file: 'isparenie-i-kipenie/HeatCurve.astro', item: named('c', 'label'), to: { id: 'HEAT' } },
	{ file: 'isparenie-i-kipenie/HeatCurve.astro', item: named('L', 'label'), to: { id: 'teplota-paroobrazovaniya' } },
	{ file: 'isparenie-i-kipenie/HeatCurve.astro', item: named('tb', 'label'), to: { id: 'temperatura-kipeniya' } },
	{ file: 'elektricheskiy-tok/wire.ts', item: named('rho'), to: { id: 'udelnoe-soprotivlenie' } },
	{ file: 'rabota-i-moshchnost-toka/JouleLab.astro', item: named('rho'), to: { id: 'udelnoe-soprotivlenie' } },
	{ file: 'tok-v-sredah/MetalLab.astro', item: named('a'), to: { id: 'temperaturnyy-koefficient' } },
	{ file: 'fotoeffekt/physics.ts', item: named('A'), to: { id: 'rabota-vyhoda' } },
	{ file: 'otrazhenie-i-prelomlenie/RefractLab.astro', item: /\bn: ([\d.]+), name: '([^']+)'/g, to: { id: 'pokazatel-prelomleniya' } },
	{ file: 'zakony-otrazheniya-i-prelomleniya/huygensLab.ts', item: /\bn: ([\d.]+), name: '([^']+)'/g, to: { id: 'pokazatel-prelomleniya' } },
	{ file: 'zvuk/SoundSpeedPicture.astro', item: named('v'), to: { id: 'SOUND' } },
	{ file: 'yadernye-reakcii/HalfLifeLab.astro', item: named('T'), to: { id: 'periody-poluraspada', column: 2 } },
	{ file: 'sila/GravityLab.astro', item: named('g'), to: { id: 'g-na-planetah', planets: true } },
	{ file: 'mayatnik/physics.ts', item: named('g'), to: { id: 'g-na-planetah', planets: true } },
	{ file: 'vselennaya/physics.ts', item: named('a'), to: { id: 'planety', column: 0, planets: true } },
	{ file: 'vselennaya/physics.ts', item: named('R'), to: { id: 'planety', column: 3, planets: true } },
	{ file: 'vselennaya/physics.ts', item: named('M'), to: { id: 'planety', column: 5, planets: true } },
	{ file: 'planety-solnechnoy-sistemy/PlanetDensityLab.astro', item: named('R'), to: { id: 'planety', column: 3, planets: true } },
	{ file: 'planety-solnechnoy-sistemy/PlanetDensityLab.astro', item: named('m'), to: { id: 'planety', column: 4, planets: true }, scale: 1e24 },
	{ file: 'planety-solnechnoy-sistemy/SolarMapPicture.astro', item: named('a'), to: { id: 'planety', column: 0, planets: true } },
	{ file: 'zakon-vsemirnogo-tyagoteniya/WeightOn.astro', item: /name: '(Земля|Марс|Венера|Юпитер)'[^\n]*?\bM: ([\d.]+e\d+)/g, to: { id: 'planety', column: 4, planets: true } },
	{ file: 'zemlya/origin/scene.ts', item: named('a'), to: { id: 'planety', column: 0, planets: true } },
];
const SOUND = { воздух: 'zvuk-v-gazah', вода: 'zvuk-v-zhidkostyah', сталь: 'zvuk-v-tverdyh-telah' };
for (const { file, item, to, scale } of MODELS) {
	const found = [...read(`components/ch/${file}`).matchAll(item)];
	if (!found.length) error(`в модели ${file} ничего не найдено`);
	for (const m of found) {
		const [name, digits] = /^[-\d]/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]];
		const value = Number(digits.replace('−', '-').replace(',', '.')) * (scale ?? 1);
		const clean = Number(value.toPrecision(12));
		if (to.id === 'SOUND') {
			const medium = pageNames(name)[0];
			if (medium === 'воздух') compare(file, '20', clean, { id: 'zvuk-v-vozduhe' });
			else compare(file, name, clean, { id: SOUND[/** @type {keyof typeof SOUND} */ (medium)] });
		} else if (to.planets && !/^(Меркурий|Венера|Земля|Марс|Юпитер|Сатурн|Уран|Нептун|Луна)$/.test(name)) continue;
		else compare(file, name, clean, target(to, name));
	}
}

// Melting model: entries are spread over lines.
for (const block of read('components/ch/plavlenie/melt.ts').split(/\n\t\{|\n\t\w+: \{/).slice(1)) {
	const tm = Number(block.match(/\btm: (-?[\d.]+)/)?.[1]);
	const name = { 0: 'лёд', 80: 'нафталин', 232: 'олово', 327: 'свинец' }[tm];
	if (!name) continue;
	compare('plavlenie/melt.ts', name, Number(block.match(/\blambda: ([\d.e]+)/)?.[1]), { id: 'teplota-plavleniya' });
	compare('plavlenie/melt.ts', name, Number(block.match(/\bcs: ([\d.]+)/)?.[1]), { id: 'teploemkost-tverdyh-tel' });
}

// Humidity: the density of saturated vapour and the psychrometric table of the chapter.
for (const r of table('nasyshchennyy-par').rows) {
	const t = lead(r.name);
	if (t <= 30) compare('vlazhnost/data.ts, плотность пара', String(r.name), RHO0[t - T_MIN], { id: 'nasyshchennyy-par', column: 2 });
}
{
	let cells = 0;
	/** @type {string[]} */
	const other = [];
	PSY_ROWS.forEach((t, i) =>
		PSY[i].forEach((value, d) => {
			const printed = table('psihrometr').rows[t].values[d];
			if (value === null && !printed) return;
			cells += 1;
			if (String(value ?? '') !== printed) other.push(`${t}°/${d}: ${value ?? '—'} и ${printed || '—'}`);
		}),
	);
	agreed += cells - other.length;
	differ += other.length;
	if (other.length) console.log(`  vlazhnost/data.ts, психрометрическая таблица: ${other.length} из ${cells} клеток (сухой термометр/разность: в главе и на странице): ${other.join('; ')}`);
}

// Nuclei of the grade 9 model: mass of the nucleus + Z electrons against the mass of the atom.
for (const m of read('components/ch/sostav-atomnogo-yadra/' + readdirSync(join(SRC, 'components/ch/sostav-atomnogo-yadra')).find((f) => read(`components/ch/sostav-atomnogo-yadra/${f}`).includes('M: 2.01355'))).matchAll(/A: (\d+), Z: (\d+), X: '(\w+)', M: ([\d.]+)/g)) {
	const mark = `^${m[1].length > 1 ? `{${m[1]}}` : m[1]}_${m[2].length > 1 ? `{${m[2]}}` : m[2]}${m[3]}`;
	const row = table('massy-izotopov').rows.find((r) => r.values[0] === mark);
	if (!row) absent.set(`massy-izotopov: ${mark}`, ['модель ядер']);
	else if (Math.abs(lead(row.values[1]) - Number(m[4]) - Number(m[2]) * 5.4858e-4) > 1.6e-5) {
		differ += 1;
		console.log(`  модель ядер 9 класса: ${mark}: ядро ${m[4]} а. е. м., атом на странице ${row.values[1]}`);
	} else agreed += 1;
}

// Constants written in the text of chapters: a number, a power of ten and a unit that belong to one constant only.
{
	/** @type {[string, number, RegExp, (v: number) => boolean][]} */
	const patterns = [
		['гравитационная постоянная', -11, /^Н·м²/, () => true],
		['постоянная Планка', -34, /^Дж·с/, (v) => v > 6.6], // 6,57 is Millikan's result of 1916
		['постоянная Больцмана', -23, /^Дж\/К/, () => true],
		['постоянная Авогадро', 23, /^моль/, () => true],
		['элементарный заряд', -19, /^Кл/, (v) => v > 1.55 && v < 1.65],
		['электрическая постоянная', -12, /^Ф\/м/, () => true],
		['постоянная Стефана — Больцмана', -8, /^Вт\/\(м/, () => true],
	];
	const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
	const files = readdirSync(DOCS, { recursive: true }).map(String).filter((f) => f.endsWith('.mdx'));
	/** @type {Map<string, Set<string>>} */
	const seen = new Map();
	for (const f of files) {
		const text = plain(readFileSync(join(DOCS, f), 'utf8'))
			.replace(/<sup>−?-?(\d+)<\/sup>/g, (m, d) => `^${/[−-]/.test(m) ? '-' : ''}${d}`)
			.replace(/\^\{(-?\d+)\}/g, '^$1')
			.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => (/^[²³]$/.test(m) ? m : `^${[...m].map((ch) => (ch === '⁻' ? '-' : SUP.indexOf(ch))).join('')}`))
			.replace(/\^2/g, '²')
			.replace(/\s*·\s*/g, '·');
		for (const m of text.matchAll(/(\d+(?:,[\d ]*\d)?)·10\^(-?\d+)[ \u00a0]*([^\s<.,;]{1,12})/g))
			for (const [name, power, unit, range] of patterns) {
				const v = Number(m[1].replace(/ /g, '').replace(',', '.'));
				if (Number(m[2]) !== power || !unit.test(m[3]) || !range(v)) continue;
				const key = `${name}|${m[1]}·10^${m[2]}`;
				seen.set(key, (seen.get(key) ?? new Set()).add(f.replace('.mdx', '')));
			}
	}
	for (const [key, where] of seen) {
		const [name, printed] = key.split('|');
		const row = table('konstanty').rows.find((r) => r.name === name);
		const v = lead(printed.replace(/ (?=\d)/g, ''));
		const mantissa = (/** @type {number} */ x) => Number(x.toExponential(12).split('e')[0]);
		if (row && [1, 2].some((i) => agrees(mantissa(v), mantissa(lead(row.values[i]))))) agreed += 1;
		else if (where.size) {
			differ += 1;
			console.log(`  ${[...where].join(', ')}: ${name} ${printed}, на странице ${row?.values.slice(1).join(' / ')} [konstanty]`);
		}
	}
}

if (absent.size) {
	console.log('  Нет на странице (в главах есть):');
	for (const [key, where] of absent) console.log(`    ${key} — ${where.join(', ')}`);
}
console.log(`  совпало ${agreed}, отличается ${differ}, нет на странице ${absent.size}`);
console.log(errors ? `ОШИБОК: ${errors}` : 'Ошибок в данных нет.');
process.exit(errors ? 1 : 0);
