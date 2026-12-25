// The PDF files of «Справочные материалы», from the same tables as the page: public/spravochnik/
//   spravochnye-dannye-ege-2027.pdf, spravochnye-dannye-oge-2027.pdf (one A4 sheet each), vse-tablicy.pdf.
// They look like «Конспект главы» on paper (components/chapter/ChapterTools.astro, the light theme): the line of small capitals, the title in the
// hand of the site, blue names, thin lines, the name of the textbook with a QR code at the end (Irina, 25 Dec 2026: «давай оформим как конспекты глав»).
// Run it again after a change of src/data/reference/:
//   PLAYWRIGHT_BROWSERS_PATH=/storage/arsenii/ig_webpage/tools/ms-playwright node scripts/make-reference-pdf.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markup, tableHtml } from '../src/components/reference/render.ts';
import { qrSvg } from '../src/components/chapter/qr.ts';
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
	font('Hand', '@fontsource/great-vibes/files/great-vibes-cyrillic-400-normal.woff2', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),
	font('Hand', '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2', 'U+0000-00FF,U+2000-206F'),
	font('Figures', 'katex/dist/fonts/KaTeX_Main-Regular.woff2'),
	font('Letters', 'katex/dist/fonts/KaTeX_Math-Italic.woff2'),
].join('');
const STYLE = `
	* { box-sizing: border-box; }
	:root { --ink: rgb(23, 24, 28); --soft: rgb(53, 56, 65); --quiet: rgb(85, 89, 98); --line: rgb(193, 195, 200); --hair: rgb(224, 226, 231); --accent: rgb(66, 86, 215); }
	body { margin: 0; padding-right: 0.3mm; color: var(--ink); background: #fff; font: 9.2pt/1.28 Alice, serif; print-color-adjust: exact; }
	.kicker { margin: 0; font-size: 8pt; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--accent); }
	h1 { margin: 0 0 1.2mm; font: 400 27pt/1.12 Hand, cursive; }
	/* capitals in a row cannot be read in this hand */
	.abbr { font: 400 0.74em Alice, serif; }
	h2 { margin: 0 0 3mm; font: 400 25pt/1.12 Hand, cursive; }
	h3 { margin: 0 0 0.9mm; font-size: 10.2pt; color: var(--accent); break-after: avoid; break-inside: avoid; }
	.source { margin: 0 0 2.6mm; font-size: 8.4pt; color: var(--quiet); }
	.columns { columns: 2; column-gap: 9mm; }
	.topic { break-before: page; }
	.topic:first-of-type { break-before: auto; }
	section { margin: 0; padding: 2mm 0 3mm; border-top: 0.25mm dashed var(--line); }
	.whole { break-inside: avoid; }
	.note { margin: 1mm 0 0; font-size: 8pt; color: var(--quiet); }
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
	i { font-family: Letters, 'Liberation Serif', serif; font-style: normal; }
	sup, sub { font-size: 0.7em; line-height: 0; }
	.rf-nuc { display: inline-grid; justify-items: end; vertical-align: middle; line-height: 1; margin-right: 0.08em; }
	.rf-nuc sup, .rf-nuc sub { line-height: 1.05; }
	.dense { font-size: 8.6pt; }
	.dense th, .dense td { padding-block: 0.16mm; padding-inline: 1mm; }
	.dense th:first-child { padding-left: 0; }
	/* many columns of numbers: all alike */
	.even td, .even thead th + th { width: 7.6%; }
	.three { columns: 3; column-gap: 7mm; }
	.three table { font-size: 8.4pt; }
	a { color: inherit; }
	.foot { display: flex; align-items: center; justify-content: space-between; gap: 6mm; margin-top: 1mm; padding-top: 2mm; border-top: 0.25mm solid var(--line); break-inside: avoid; }
	.brand { font: 400 19pt/1.1 Hand, cursive; color: var(--accent); }
	.address { margin: 0; font-size: 8.4pt; color: var(--quiet); }
	.qr { flex: none; width: 17mm; height: 17mm; }
	.qr svg { display: block; width: 100%; height: 100%; }
`;
/** The end of a file: the textbook and the way to the same tables on the site. */
const foot = (/** @type {string} */ anchor) =>
	`<footer class="foot"><div><div class="brand">Интерактивный учебник физики Ирины Горбуновой</div><p class="address">physig.ru</p></div><div class="qr">${qrSvg(`https://physig.ru/uchebnik/spravochnik/${anchor}`, 'QR-код страницы «Справочные материалы»')}</div></footer>`;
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
const of = (/** @type {string} */ topic) => TABLES.filter((t) => t.topic === topic);

const exam = (/** @type {'ege' | 'oge'} */ id, /** @type {string} */ name) => ({
	file: `spravochnye-dannye-${id}-2027.pdf`,
	title: `Справочные данные ${name}`,
	pages: 1,
	body: `<p class="kicker">Справочные данные · ${name} 2027</p><h1>Справочные данные <span class="abbr">${name}</span> по физике</h1><p class="source">Как в демонстрационном варианте ${name} 2027 года (ФИПИ, fipi.ru).</p><div class="exam">${flow(of(id))}</div>${foot(`#${id}`)}`,
});
const main = TOPICS.filter((t) => t.id !== 'ege' && t.id !== 'oge');
const FILES = [
	exam('ege', 'ЕГЭ'),
	exam('oge', 'ОГЭ'),
	{
		file: 'vse-tablicy.pdf',
		title: 'Справочные материалы по физике',
		body: `${main.map((t) => `<div class="topic"><p class="kicker">Справочные материалы по физике</p><h2>${t.title}</h2>${flow(of(t.id))}</div>`).join('')}${foot('')}`,
	},
];

const browser = await chromium.launch();
/** The width of the text on the sheet: A4 without the margins of 13 mm, in CSS pixels. */
const page = await browser.newPage({ viewport: { width: Math.floor((184 / 25.4) * 96), height: 1000 } });
await page.emulateMedia({ media: 'print' });
for (const { file, title, body, pages } of FILES) {
	await page.setContent(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title><style>${FONTS}${STYLE}</style></head><body>${body}</body></html>`);
	await page.evaluate(() => document.fonts.ready);
	const tooWide = await page.evaluate(() =>
		[...document.querySelectorAll('section')].filter((s) => (s.querySelector('table')?.offsetWidth ?? 0) > s.clientWidth + 1).map((s) => s.querySelector('h3')?.textContent),
	);
	if (tooWide.length) throw new Error(`${file}: wider than the column: ${tooWide.join('; ')}`);
	const pdf = await page.pdf({
		path: join(OUT, file),
		format: 'A4',
		margin: { top: '11mm', bottom: pages === 1 ? '10mm' : '15mm', left: '13mm', right: '13mm' },
		printBackground: true,
		// a file of several pages: their numbers
		displayHeaderFooter: pages !== 1,
		headerTemplate: '<span></span>',
		footerTemplate:
			'<div style="width:100%;padding:0 13mm;display:flex;justify-content:space-between;font:7.5pt serif;color:#555962"><span>Интерактивный учебник физики Ирины Горбуновой · physig.ru</span><span><span class="pageNumber"></span> из <span class="totalPages"></span></span></div>',
		tagged: true,
	});
	const count = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
	if (pages && count !== pages) throw new Error(`${file}: ${count} pages instead of ${pages}`);
	console.log(file, count);
}
await browser.close();
