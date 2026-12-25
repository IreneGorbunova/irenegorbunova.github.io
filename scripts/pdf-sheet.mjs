// The sheet of every PDF file of the site: the look of «Конспект главы» (components/chapter/ChapterTools.astro), dark as the site and white for the printer
// (Irina, 25 Dec 2026). Used by make-reference-pdf.mjs and make-exam-pdf.mjs:
//   await print({ out, file: 'x.pdf', title, body, style, pages: 1, anchor: 'uchebnik/…' })   → x.pdf (dark) and x-pechat.pdf (white)
// In `body`: <p class="kicker">, <h1> (capitals in <span class="abbr">), <p class="source">, <div class="columns">, <section class="whole"><h3>…, foot(…).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { qrSvg } from '../src/components/chapter/qr.ts';
import { ROOT, chromium } from './scene-shot.mjs';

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
export const STYLE = `
	* { box-sizing: border-box; }
	html { background: var(--ground); print-color-adjust: exact; }
	body { margin: 0; padding-right: 0.3mm; color: var(--ink); font: 9.2pt/1.28 Alice, serif; }
	.kicker { margin: 0; font-size: 8pt; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--accent); }
	h1 { margin: 0 0 1.2mm; font: 400 27pt/1.12 Hand, cursive; }
	/* capitals in a row cannot be read in this hand */
	.abbr { font: 400 0.74em Alice, serif; }
	h2 { margin: 0 0 3mm; font: 400 25pt/1.12 Hand, cursive; }
	h3 { margin: 0 0 0.9mm; font-size: 10.2pt; color: var(--accent); break-after: avoid; break-inside: avoid; }
	.source { margin: 0 0 2.6mm; font-size: 8.4pt; color: var(--quiet); }
	.columns { columns: 2; column-gap: 9mm; }
	section { margin: 0; padding: 2mm 0 3mm; border-top: 0.25mm dashed var(--line); }
	.whole { break-inside: avoid; }
	.note { margin: 1mm 0 0; font-size: 8pt; color: var(--quiet); }
	i { font-family: Letters, 'Liberation Serif', serif; font-style: normal; }
	sup, sub { font-size: 0.7em; line-height: 0; }
	a { color: inherit; }
	.foot { display: flex; align-items: center; justify-content: space-between; gap: 6mm; margin-top: 1mm; padding-top: 2mm; border-top: 0.25mm solid var(--line); break-inside: avoid; }
	.brand { font: 400 19pt/1.1 Hand, cursive; color: var(--accent); }
	.address { margin: 0; font-size: 8.4pt; color: var(--quiet); }
	/* always dark on white: that is what the camera of a phone reads */
	.qr { flex: none; width: 17mm; height: 17mm; padding: 1mm; border-radius: 1mm; background: #fff; }
	.qr svg { display: block; width: 100%; height: 100%; }
`;
/** The colors of «Конспект главы» in the two themes of the site. */
const THEMES = {
	dark: { ground: 'rgb(20, 24, 41)', ink: '#fff', quiet: 'rgb(160, 165, 186)', line: 'rgb(72, 78, 108)', hair: 'rgb(40, 45, 68)', accent: 'rgb(251, 223, 157)' },
	light: { ground: '#fff', ink: 'rgb(23, 24, 28)', quiet: 'rgb(85, 89, 98)', line: 'rgb(193, 195, 200)', hair: 'rgb(224, 226, 231)', accent: 'rgb(66, 86, 215)' },
};
/** The sheet with its margins, colored to its edges; at the foot of a file of several pages stand their numbers. */
const sheet = (/** @type {typeof THEMES['dark']} */ c, /** @type {number | undefined} */ pages) => {
	const foot = `font: 7.5pt Alice, serif; color: ${c.quiet};`;
	const numbers = `@bottom-left { content: 'Интерактивный учебник физики Ирины Горбуновой · physig.ru'; ${foot} } @bottom-right { content: counter(page) ' из ' counter(pages); ${foot} }`;
	return `:root { ${Object.entries(c).map(([name, color]) => `--${name}: ${color};`).join(' ')} } @page { size: A4; margin: 11mm 13mm ${pages === 1 ? 10 : 15}mm; background: ${c.ground}; ${pages === 1 ? '' : numbers} }`;
};
/** The end of a file: the textbook and the way to its page on the site. `label`: what the QR code is, for screen readers. */
export const foot = (/** @type {string} */ path, /** @type {string} */ label) =>
	`<footer class="foot"><div><div class="brand">Интерактивный учебник физики Ирины Горбуновой</div><p class="address">physig.ru</p></div><div class="qr">${qrSvg(`https://physig.ru/${path}`, label)}</div></footer>`;

/** The width of the text on the sheet: A4 without the margins of 13 mm, in CSS pixels. */
const WIDTH = Math.floor((184 / 25.4) * 96);
/**
 * Prints the files, each dark and white. `check` runs in the page before printing and returns what is wrong («» or a list).
 * @param { out: string, files: { file: string, title: string, body: string, pages?: number }[], style?: string, check?: () => string[] } job
 */
export const print = async ({ out, files, style = '', check }) => {
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: WIDTH, height: 1000 } });
	await page.emulateMedia({ media: 'print' });
	for (const { file, title, body, pages } of files)
		for (const [theme, colors] of Object.entries(THEMES)) {
			const name = theme === 'light' ? file.replace('.pdf', '-pechat.pdf') : file;
			await page.setContent(
				`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${title}</title><style>${FONTS}${sheet(colors, pages)}${STYLE}${style}</style></head><body>${body}</body></html>`,
			);
			await page.evaluate(() => document.fonts.ready);
			const wrong = check ? await page.evaluate(check) : [];
			if (wrong.length) throw new Error(`${name}: ${wrong.join('; ')}`);
			const pdf = await page.pdf({ path: join(out, name), preferCSSPageSize: true, printBackground: true, tagged: true });
			const count = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
			if (pages && count !== pages) throw new Error(`${name}: ${count} pages instead of ${pages}`);
			console.log(name, count);
		}
	await browser.close();
};
