// The PDF files of «Справочные материалы», from the same tables as the page: public/spravochnik/
//   spravochnye-dannye-ege-2027.pdf, spravochnye-dannye-oge-2027.pdf (one A4 sheet each), vse-tablicy.pdf,
//   and each of them once more with «-pechat» at the end of its name.
// They look like «Конспект главы» (components/chapter/ChapterTools.astro): the line of small capitals, the title in the hand of the site, colored names,
// thin lines, the name of the textbook with a QR code at the end. The first ones are dark, as the site and the picture of a конспект («там фон как
// фон на сайте в тёмном режиме», Irina, 25 Dec 2026), those for the printer white.
// Run it again after a change of src/data/reference/:
//   PLAYWRIGHT_BROWSERS_PATH=<folder of the browsers> node scripts/make-reference-pdf.mjs
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { markup, tableHtml } from '../src/components/reference/render.ts';
import { TABLES, TOPICS } from '../src/data/reference/index.ts';
import { foot, print } from './pdf-sheet.mjs';
import { ROOT } from './scene-shot.mjs';

const OUT = join(ROOT, 'public/spravochnik');
mkdirSync(OUT, { recursive: true });

/** @typedef {import('../src/data/reference/types.ts').RefTable} RefTable */

/** The rules of the tables; the sheet itself is in pdf-sheet.mjs. */
const STYLE = `
	.topic { break-before: page; }
	.topic:first-of-type { break-before: auto; }
	table { width: 100%; border-collapse: collapse; }
	thead { display: table-header-group; }
	tr { break-inside: avoid; }
	th, td { padding: 0.42mm 1.2mm; text-align: right; font-weight: 400; vertical-align: baseline; }
	th:first-child { padding-left: 0; text-align: left; }
	td:last-child, thead th:last-child { padding-right: 0.6mm; }
	tbody tr + tr > * { border-top: 0.18mm solid var(--hair); }
	thead th { vertical-align: bottom; padding-bottom: 0.7mm; font-size: 7.9pt; line-height: 1.15; color: var(--quiet); border-bottom: 0.25mm solid var(--line); }
	td, .rf-num, .rf-u { font-family: Figures, Alice, serif; white-space: nowrap; }
	td[data-n] { padding-right: calc(0.6mm + var(--pad, 0) * 0.5em); }
	.rf-t { text-align: center; }
	.rf-detail { color: var(--quiet); }
	/* the names take the room that the numbers leave */
	td, thead th + th { width: 1%; }
	thead th:first-child:nth-last-child(2) + th { width: 45%; }
	/* the sheet of an exam: everything on one page, the end of the sheet at the end of the page */
	.exam { font-size: 8.75pt; line-height: 1.2; }
	.exam section { padding: 1.5mm 0 2.1mm; }
	.exam th, .exam td { padding-block: 0.175mm; }
	.exam h3 { font-size: 9.6pt; margin-bottom: 0.5mm; }
	.rf-nuc { display: inline-grid; justify-items: end; vertical-align: middle; line-height: 1; margin-right: 0.08em; }
	.rf-nuc sup, .rf-nuc sub { line-height: 1.05; }
	.dense { font-size: 8.6pt; }
	.dense th, .dense td { padding-block: 0.16mm; padding-inline: 1mm; }
	.dense th:first-child { padding-left: 0; }
	/* many columns of numbers: all alike */
	.even td, .even thead th + th { width: 7.6%; }
	.three { columns: 3; column-gap: 7mm; }
	.three table { font-size: 8.4pt; }
`;
/** Tables as wide as the page; the others stand in two columns. */
const full = (/** @type {RefTable} */ t) => t.wide || ['konstanty', 'edinicy', 'sinusy'].includes(t.id);
const block = (/** @type {RefTable} */ t) => {
	const kind = `${t.rows.length > 48 && !full(t) ? '' : 'whole'}${t.wide && t.id !== 'solnce-zemlya-luna' ? ' dense' : ''}${t.columns.length > 9 ? ' even' : ''}`;
	const table = tableHtml(t, { joined: true });
	const note = t.note ? `<p class="note">${markup(t.note)}</p>` : '';
	return `<section class="${kind}"><h3>${t.title}</h3>${t.id === 'sinusy' ? `<div class="three dense">${table}</div>` : table}${note}</section>`;
};
/** Neighbouring tables of one kind go together: in two columns or across the page. */
const flow = (/** @type {RefTable[]} */ tables) => {
	/** @type {RefTable[][]} */
	const runs = [];
	for (const t of tables) {
		const last = runs.at(-1);
		if (last && full(last[0]) === full(t)) last.push(t);
		else runs.push([t]);
	}
	return runs.map((r) => (full(r[0]) ? r.map(block).join('') : `<div class="columns">${r.map(block).join('')}</div>`)).join('');
};
const QR = 'QR-код страницы «Справочные материалы»';
const of = (/** @type {string} */ topic) => TABLES.filter((t) => t.topic === topic);

const exam = (/** @type {'ege' | 'oge'} */ id, /** @type {string} */ name) => ({
	file: `spravochnye-dannye-${id}-2027.pdf`,
	title: `Справочные данные ${name}`,
	pages: 1,
	body: `<p class="kicker">Справочные данные · ${name} 2027</p><h1>Справочные данные <span class="abbr">${name}</span> по физике</h1><p class="source">Как в демонстрационном варианте ${name} 2027 года (ФИПИ, fipi.ru).</p><div class="exam">${flow(of(id))}</div>${foot(`uchebnik/spravochnik/#${id}`, QR)}`,
});
const main = TOPICS.filter((t) => t.id !== 'ege' && t.id !== 'oge');
const FILES = [
	exam('ege', 'ЕГЭ'),
	exam('oge', 'ОГЭ'),
	{
		file: 'vse-tablicy.pdf',
		title: 'Справочные материалы по физике',
		body: `${main.map((t) => `<div class="topic"><p class="kicker">Справочные материалы по физике</p><h2>${t.title}</h2>${flow(of(t.id))}</div>`).join('')}${foot('uchebnik/spravochnik/', QR)}`,
	},
];

await print({
	out: OUT,
	files: FILES,
	style: STYLE,
	check: () => [...document.querySelectorAll('section')].filter((s) => (s.querySelector('table')?.offsetWidth ?? 0) > s.clientWidth + 1).map((s) => `wider than the column: ${s.querySelector('h3')?.textContent}`),
});
