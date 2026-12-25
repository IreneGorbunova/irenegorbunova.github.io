// «Все формулы ЕГЭ» and «Все формулы ОГЭ», from the data of the pages «темы и формулы» (src/data/exams/): public/ekzameny/
//   vse-formuly-ege-2027.pdf, vse-formuly-oge-2027.pdf (dark, as the site) and the same with «-pechat» (white, for the printer).
// Run it again after a change of the topics; `PAGES` fails when a sheet grows by a page.
//   PLAYWRIGHT_BROWSERS_PATH=<folder of the browsers> node scripts/make-exam-pdf.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { m } from '../src/components/exam/parts.ts';
import { rich } from '../src/components/exam/rich.ts';
import { EXAMS } from '../src/data/exams/index.ts';
import { foot, print } from './pdf-sheet.mjs';
import { ROOT } from './scene-shot.mjs';

const OUT = join(ROOT, 'public/ekzameny');
mkdirSync(OUT, { recursive: true });
const PAGES = { ege: 4, oge: 2 };
/** The groups, sections or topics that begin a sheet: every sheet has its own two columns of equal height. */
const BREAKS = { ege: ['1.4', '2.2.7', '3.4.4'], oge: ['2'] };

/** @typedef {import('../src/data/exams/types.ts').Exam} Exam */
/** @typedef {import('../src/data/exams/types.ts').Formula} Formula */
/** @typedef {import('../src/data/exams/types.ts').Topic} Topic */

/** The styles of KaTeX with its fonts inside, so that the page needs no files. */
const KATEX = join(ROOT, 'node_modules/katex/dist');
const katexCss = readFileSync(join(KATEX, 'katex.min.css'), 'utf8').replace(
	/src:url\((fonts\/[^)]+\.woff2)\)[^;}]*/g,
	(_, file) => `src:url(data:font/woff2;base64,${readFileSync(join(KATEX, file)).toString('base64')}) format("woff2")`,
);
if (/url\(fonts/.test(katexCss)) throw new Error('a font of KaTeX is not embedded');

const STYLE = `
	${katexCss}
	.ege { font-size: 8.4pt; line-height: 1.2; }
	.oge { font-size: 9.2pt; line-height: 1.22; }
	.columns { column-gap: 8mm; }
	.columns + .columns { break-before: page; }
	h2 { margin: 0 0 0.8mm; font-size: 20pt; line-height: 1.05; break-after: avoid; }
	h2:not(:first-child) { margin-top: 2.6mm; }
	.group + .group { margin-top: 1.4mm; }
	.group { padding: 1.1mm 0 0; }
	h3 { font-size: 1.17em; }
	h4 { margin: 1mm 0 0.3mm; font-size: 1em; font-weight: 700; break-after: avoid; }
	.f { break-inside: avoid; }
	/* an inline box never splits between two columns or sheets */
	.in { display: inline-grid; width: 100%; vertical-align: top; grid-template-columns: 9.95em minmax(0, 1fr); column-gap: 2mm; align-items: center; padding: 0.36mm 0; }
	/* a numerator stays clear of the line above it */
	.in:has(.mfrac) { padding-top: 0.6mm; }
	.f + .f { border-top: 0.18mm solid var(--hair); }
	.n { color: var(--quiet); line-height: 1.15; }
	.t { display: flex; flex-wrap: wrap; align-items: center; gap: 0.7mm 5mm; }
	.x { min-width: 0; }
	/* Russian letters in the indices: the font of the sheet, not one of the computer */
	.katex { font: 1.12em/1.15 KaTeX_Main, Alice, serif; }
	.f .note { flex-basis: 100%; margin: 0; font-size: 0.88em; line-height: 1.17; }
	.note .katex { font-size: 1.05em; }
	.star { color: var(--accent); }
	.end { margin-top: 2mm; }
`;

/** The only word longer than the column of names. */
const name = (/** @type {string} */ s) => s.replace('Центростремительное', 'Центростреми\u00adтельное');
const row = (/** @type {Formula} */ f) =>
	`<div class="f"><div class="in"><div class="n">${name(f.name)}${f.extra ? '<b class="star">*</b>' : ''}</div><div class="t">${f.tex.map((x) => `<span class="x">${m(x)}</span>`).join('')}${f.note ? `<p class="note">${rich(f.note)}</p>` : ''}</div></div></div>`;
/** One formula says its name itself; several stand under the name of their topic. */
const topic = (/** @type {Topic} */ t) => {
	const rows = (t.formulas ?? []).map(row);
	return rows.length > 1 ? `<h4>${t.name}</h4>${rows.join('')}` : rows.join('');
};
/** The groups in two columns, sheet by sheet; the title of a section stands over its first group. */
const sheets = (/** @type {Exam} */ e) => {
	const out = [''];
	for (const s of e.sections)
		s.groups.forEach((g, i) => {
			if (BREAKS[e.id].includes(g.code ?? s.code)) out.push('');
			const at = g.topics.findIndex((t) => BREAKS[e.id].includes(t.code));
			const parts = at > 0 ? [g.topics.slice(0, at), g.topics.slice(at)] : [g.topics];
			parts.forEach((topics, k) => {
				if (k) out.push('');
				out[out.length - 1] += `${i || k ? '' : `<h2>${s.title}</h2>`}<section class="group">${g.title ? `<h3>${g.title}${k ? ' (продолжение)' : ''}</h3>` : ''}${topics.map(topic).join('')}</section>`;
			});
		});
	return out.map((x) => `<div class="columns">${x}</div>`).join('');
};
const file = (/** @type {Exam} */ e) => ({
	file: `vse-formuly-${e.id}-2027.pdf`,
	title: `Все формулы ${e.name} по физике`,
	pages: PAGES[e.id],
	body: `<p class="kicker">Темы и формулы · ${e.name} 2027</p><h1>Все формулы <span class="abbr">${e.name}</span> по физике</h1><p class="source">Формулы кодификатора ${e.name} 2027 года (ФИПИ, fipi.ru) в обозначениях учебника. <b class="star">*</b> ${e.star}</p><div class="${e.id}">${sheets(e)}</div><div class="end">${foot(`uchebnik/ekzameny/${e.id}-temy/`, `QR-код страницы «${e.name}: темы и формулы»`)}</div>`,
});

await print({
	out: OUT,
	files: [file(EXAMS.ege), file(EXAMS.oge)],
	style: STYLE,
	check: () => [
		...[...document.querySelectorAll('.x')].filter((x) => x.getBoundingClientRect().right > (x.parentElement?.getBoundingClientRect().right ?? 0) + 1).map((x) => `wider than its place: ${x.textContent?.slice(0, 40)}`),
		...[...document.querySelectorAll('.n')].filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => `a long word: ${n.textContent}`),
		...[...document.fonts].filter((f) => f.status === 'error').map((f) => `font: ${f.family}`),
	],
});
