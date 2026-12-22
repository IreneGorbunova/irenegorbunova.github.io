// The PDF files of «Справочные материалы», from the same tables as the page: public/spravochnik/
//   spravochnye-dannye-ege-2027.pdf, spravochnye-dannye-oge-2027.pdf, vse-tablicy.pdf (A4, black on white).
// Run it again after a change of src/data/reference/:
//   PLAYWRIGHT_BROWSERS_PATH=/storage/arsenii/ig_webpage/tools/ms-playwright node scripts/make-reference-pdf.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markup, tableHtml } from '../src/components/reference/render.ts';
import { TABLES, TOPICS } from '../src/data/reference/index.ts';
import { ROOT, chromium } from './scene-shot.mjs';

const OUT = join(ROOT, 'public/spravochnik');
mkdirSync(OUT, { recursive: true });

/** @typedef {import('../src/data/reference/types.ts').RefTable} RefTable */

/** Fonts of the site, written into the page: the PDF does not depend on the fonts of the computer. */
const font = (/** @type {string} */ family, /** @type {string} */ file, /** @type {string} */ range = '') =>
	`@font-face{font-family:${family};src:url(data:font/woff2;base64,${readFileSync(join(ROOT, 'node_modules', file)).toString('base64')}) format('woff2');${range && `unicode-range:${range}`}}`;
const FONTS = [
	font('Alice', '@fontsource/alice/files/alice-cyrillic-400-normal.woff2', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),
	font('Alice', '@fontsource/alice/files/alice-latin-400-normal.woff2', 'U+0000-00FF,U+2000-206F,U+2212'),
	font('Figures', 'katex/dist/fonts/KaTeX_Main-Regular.woff2'),
	font('Letters', 'katex/dist/fonts/KaTeX_Math-Italic.woff2'),
].join('');
const STYLE = `
	* { box-sizing: border-box; }
	body { margin: 0; padding-right: 0.3mm; color: #000; background: #fff; font: 9.4pt/1.28 Alice, serif; }
	h1 { margin: 0 0 1mm; font-size: 16pt; font-weight: 400; }
	h2 { margin: 0 0 3mm; font-size: 14pt; font-weight: 400; }
	h3 { margin: 0 0 1mm; font-size: 10.4pt; break-after: avoid; break-inside: avoid; }
	p { margin: 0 0 4mm; font-size: 8.8pt; }
	.columns { columns: 2; column-gap: 7mm; }
	.topic { break-before: page; }
	.topic:first-of-type { break-before: auto; }
	section { margin: 0 0 4mm; }
	.whole { break-inside: avoid; }
	.note { margin: 1mm 0 0; font-size: 8pt; }
	table { width: 100%; border-collapse: collapse; }
	thead { display: table-header-group; }
	tr { break-inside: avoid; }
	th, td { padding: 0.35mm 1.4mm; border: 0.2mm solid #777; text-align: right; font-weight: 400; vertical-align: baseline; }
	thead th { vertical-align: bottom; font-size: 8.4pt; background: #eee; print-color-adjust: exact; }
	th:first-child { text-align: left; }
	td, .rf-num, .rf-u { font-family: Figures, Alice, serif; white-space: nowrap; }
	td[data-n] { padding-right: calc(1.4mm + var(--pad, 0) * 0.5em); }
	.rf-t { text-align: center; }
	/* the names take the room that the numbers leave */
	td, thead th + th { width: 1%; }
	thead th:first-child:nth-last-child(2) + th { width: 45%; }
	.exam { font-size: 8.9pt; line-height: 1.2; }
	.exam section { margin-bottom: 2.6mm; }
	.exam th, .exam td { padding-block: 0.16mm; }
	.exam h3 { font-size: 9.8pt; margin-bottom: 0.6mm; }
	i { font-family: Letters, 'Liberation Serif', serif; font-style: normal; }
	sup, sub { font-size: 0.7em; line-height: 0; }
	.rf-nuc { display: inline-grid; justify-items: end; vertical-align: middle; line-height: 1; margin-right: 0.08em; }
	.rf-nuc sup, .rf-nuc sub { line-height: 1.05; }
	.dense { font-size: 8.6pt; }
	.dense th, .dense td { padding-block: 0.12mm; }
	.dense th, .dense td { padding-inline: 1mm; }
	.three { columns: 3; column-gap: 5mm; }
	.three table { font-size: 8.4pt; }
	a { color: inherit; }
`;
/** Tables as wide as the page; the others stand in two columns. */
const full = (/** @type {RefTable} */ t) => t.wide || ['konstanty', 'edinicy', 'sinusy'].includes(t.id);
const block = (/** @type {RefTable} */ t) => {
	const kind = `${t.rows.length > 48 && !full(t) ? '' : 'whole'}${t.wide && t.id !== 'solnce-zemlya-luna' ? ' dense' : ''}`;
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
const of = (/** @type {string} */ topic) => TABLES.filter((t) => t.topic === topic);

const exam = (/** @type {'ege' | 'oge'} */ id, /** @type {string} */ name) => ({
	file: `spravochnye-dannye-${id}-2027.pdf`,
	title: `Справочные данные ${name}`,
	body: `<h1>Справочные данные ${name} по физике</h1><p>Как в демонстрационном варианте ${name} 2027 года (ФИПИ, fipi.ru).</p><div class="exam">${flow(of(id))}</div>`,
});
const main = TOPICS.filter((t) => t.id !== 'ege' && t.id !== 'oge');
const FILES = [
	exam('ege', 'ЕГЭ'),
	exam('oge', 'ОГЭ'),
	{
		file: 'vse-tablicy.pdf',
		title: 'Справочные материалы по физике',
		body: main
			.map((t, i) => `<div class="topic">${i ? '' : '<h1>Справочные материалы по физике</h1>'}<h2>${t.title}</h2>${flow(of(t.id))}</div>`)
			.join(''),
	},
];

const browser = await chromium.launch();
/** The width of the text on the sheet: A4 without the margins of 13 mm, in CSS pixels. */
const page = await browser.newPage({ viewport: { width: Math.floor((184 / 25.4) * 96), height: 1000 } });
await page.emulateMedia({ media: 'print' });
for (const { file, title, body } of FILES) {
	await page.setContent(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title><style>${FONTS}${STYLE}</style></head><body>${body}</body></html>`);
	await page.evaluate(() => document.fonts.ready);
	const tooWide = await page.evaluate(() =>
		[...document.querySelectorAll('section')].filter((s) => (s.querySelector('table')?.offsetWidth ?? 0) > s.clientWidth + 1).map((s) => s.querySelector('h3')?.textContent),
	);
	if (tooWide.length) throw new Error(`${file}: wider than the column: ${tooWide.join('; ')}`);
	await page.pdf({
		path: join(OUT, file),
		format: 'A4',
		margin: { top: '12mm', bottom: '15mm', left: '13mm', right: '13mm' },
		printBackground: true,
		displayHeaderFooter: true,
		headerTemplate: '<span></span>',
		footerTemplate:
			'<div style="width:100%;padding:0 13mm;display:flex;justify-content:space-between;font:7.5pt serif;color:#000"><span>Интерактивный учебник физики Ирины Горбуновой · physig.ru</span><span><span class="pageNumber"></span> из <span class="totalPages"></span></span></div>',
		tagged: true,
	});
	console.log(file);
}
await browser.close();
