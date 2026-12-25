// «Памятка на один лист» of «ОГЭ и ЕГЭ», one A4 page: public/ekzameny/pamyatka-ekzamen.pdf (dark) and pamyatka-ekzamen-pechat.pdf (white, for the printer).
// The text: src/data/exams/memo.ts, the look: pdf-sheet.mjs. Run it again after a change of either:
//   PLAYWRIGHT_BROWSERS_PATH=<folder of the browsers> node scripts/make-memo-pdf.mjs
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { MEMO, MEMO_NOTE, ROWS } from '../src/data/exams/memo.ts';
import { foot, print } from './pdf-sheet.mjs';
import { ROOT } from './scene-shot.mjs';

const OUT = join(ROOT, 'public/ekzameny');
mkdirSync(OUT, { recursive: true });

const STYLE = `
	.memo { font-size: 10.4pt; line-height: 1.3; }
	.memo h3 { margin-bottom: 1.4mm; font-size: 13pt; }
	.memo section { padding: 2.6mm 0 3.4mm; }
	.memo ul { margin: 0; padding: 0; list-style: none; }
	.memo li { position: relative; margin-bottom: 1.1mm; padding-left: 6mm; }
	/* a box to tick with a pen */
	.memo li::before { content: ''; position: absolute; left: 0; top: 0.9mm; width: 3mm; height: 3mm; border: 0.25mm solid var(--quiet); }
	.row { display: grid; grid-template-columns: 6mm 1fr; align-items: center; margin-top: 1.5mm; }
	.row b { font-size: 10pt; }
	.row small { grid-column: 2; font-size: 8.6pt; color: var(--quiet); }
	.cells { display: grid; grid-template-columns: repeat(17, 1fr); border: 0.25mm solid var(--quiet); }
	.cells span { height: 5.8mm; text-align: center; font: 12pt/5.8mm Figures, serif; }
	.cells span + span { border-left: 0.2mm dashed var(--line); }
	.memo-note { margin: 0 0 3mm; font-size: 9.4pt; color: var(--quiet); }
`;
const row = (/** @type {typeof ROWS[number]} */ r) =>
	`<div class="row"><b>${r.no}</b><div class="cells">${Array.from({ length: 17 }, (_, i) => `<span>${r.cells[i] ?? ''}</span>`).join('')}</div><small>${r.what}</small></div>`;
const part = (/** @type {typeof MEMO[number]} */ p) =>
	`<section class="whole"><h3>${p.title}</h3><ul>${p.items.map((x) => `<li>${x}</li>`).join('')}</ul>${p.title.endsWith('№ 1') ? ROWS.map(row).join('') : ''}</section>`;

await print({
	out: OUT,
	files: [
		{
			file: 'pamyatka-ekzamen.pdf',
			title: 'Памятка к экзамену по физике',
			pages: 1,
			body: `<p class="kicker">ОГЭ и ЕГЭ по физике · 2027</p><h1>Памятка на день экзамена</h1><div class="columns memo">${MEMO.map(part).join('')}</div><p class="memo-note">${MEMO_NOTE}</p>${foot('uchebnik/ekzameny/blanki/', 'QR-код страницы «Бланки и день экзамена»')}`,
		},
	],
	style: STYLE,
});
