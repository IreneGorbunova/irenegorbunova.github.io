/**
 * Reference tables as HTML: used by the page «Справочные материалы» (ReferenceIndex.astro) and by the PDF files
 * (scripts/make-reference-pdf.mjs), so that both print the same table. The notation of the cells is described in
 * src/data/reference/types.ts.
 */
import type { Column, RefTable, Row } from '../../data/reference/types.ts';

const NBSP = '\u00a0';
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** «10^{-3}», «м/с^2», «T_0» → <sup>, <sub>. Mass and charge numbers of a nucleus stand one above the other. */
export const markup = (s: string): string =>
	escape(s)
		.replace(/\^(\{[^}]+\}|.)_(\{[^}]+\}|.)/g, (_, a, z) => `<span class="rf-nuc"><sup>${a.replace(/[{}]/g, '')}</sup><sub>${z.replace(/[{}]/g, '')}</sub></span>`)
		.replace(/\^(\{[^}]+\}|.)/g, (_, x) => `<sup>${x.replace(/[{}]/g, '')}</sup>`)
		.replace(/_(\{[^}]+\}|.)/g, (_, x) => `<sub>${x.replace(/[{}]/g, '')}</sub>`);
/** A value or a unit: it never breaks at a space. */
export const value = (s: string) => markup(s.replace(/ /g, NBSP));
/** The letter of a quantity: Latin and Greek letters in italics, indices upright. */
export const letter = (s: string): string => markup(s).replace(/(^|[^<\w/&])([A-Za-zα-ωΑ-Ω])(?![\w>;])/g, '$1<i>$2</i>');

const PLAIN_NUMBER = /^[−\d][\d ]*(,\d+)?$/;
/**
 * The digits after the comma that a cell lacks against the longest one of its column, so that the commas stand under
 * each other; undefined for a column with powers of ten, ranges or words.
 */
const missingDigits = (rows: Row[], column: number): number[] | undefined => {
	const cells = rows.map((r) => r.values[column]);
	if (!cells.some((c) => c.includes(',')) || cells.some((c) => c && !PLAIN_NUMBER.test(c))) return undefined;
	const digits = cells.map((c) => (c.includes(',') ? c.split(',')[1].length + 0.55 : 0));
	const most = Math.max(...digits);
	return digits.map((d) => most - d);
};

const headOf = (c: Column) =>
	`<span class="rf-q">${escape(c.title)}${c.symbol ? ` ${letter(c.symbol)}` : ''}</span>${c.unit ? `, <span class="rf-u">${value(c.unit)}</span>` : ''}`;

/** Name of a row for reading: «спирт», «дуб (сухой)». */
export const rowName = (r: Row) => `${escape(r.name)}${r.detail ? ` <span class="rf-detail">(${markup(r.detail)})</span>` : ''}`;

/** A letter, its value and a unit of the row, as in the exam sheet: «g = 10 м/с²» in one cell (for the narrow columns of a PDF). */
const joinedHtml = (t: RefTable): string =>
	`<table><thead><tr><th>${escape(t.head)}</th><th>${escape(t.columns[1].title)}</th></tr></thead><tbody>${t.rows
		.map((r) => {
			const [sign, number] = r.values;
			const left = sign ? `${t.columns[0].letters ? letter(sign) : value(sign)} = ` : '';
			return `<tr><th>${rowName(r)}</th><td>${left}${value(number)}${r.unit ? NBSP + value(r.unit) : ''}</td></tr>`;
		})
		.join('')}</tbody></table>`;

/**
 * The table itself. Attributes for the script of the page: a number has data-n; the unit to copy with it stands on the
 * head of its column or on its row (data-u); the keys of the search on the row (data-k).
 */
export const tableHtml = (t: RefTable, { joined = false } = {}): string => {
	const ownUnits = t.rows.some((r) => r.unit);
	if (joined && ownUnits && t.columns.length === 2 && t.columns[0].text) return joinedHtml(t);
	const padding = t.columns.map((_, i) => missingDigits(t.rows, i));
	// the psychrometer: the unit of all columns stands in the note, the head is a number
	const heads = t.columns.map((c) => (t.id === 'psihrometr' ? c.title : headOf(c)));
	const unit = (u: string | undefined) => (u ? ` data-u="${escape(u)}"` : '');
	const head = [
		`<th scope="col">${t.head === 't, °C' || t.head === 'p, кПа' ? letter(t.head) : escape(t.head)}</th>`,
		...t.columns.map((c, i) => `<th scope="col"${unit(c.unit)}${c.text ? ' class="rf-t"' : ''}>${heads[i]}</th>`),
		...(ownUnits ? ['<th scope="col" class="rf-t">Единица</th>'] : []),
	].join('');
	const body = t.rows
		.map((r, y) => {
			const cells = r.values.map((v, x) => {
				const c = t.columns[x];
				if (c.text) return `<td class="rf-t">${c.letters ? letter(v) : value(v)}</td>`;
				if (!v || v === '—') return '<td class="rf-0">—</td>';
				const pad = padding[x]?.[y];
				return `<td data-n${pad ? ` style="--pad:${Number(pad.toFixed(2))}"` : ''}>${value(v)}</td>`;
			});
			if (ownUnits) cells.push(`<td class="rf-t rf-u">${value(r.unit ?? '')}</td>`);
			const keys = r.keys ? ` data-k="${escape(r.keys.join('|'))}"` : '';
			return `<tr${keys}${r.genitive ? ' data-gen' : ''}${unit(r.unit)}><th scope="row"${/^[−\d]/.test(r.name) ? ' class="rf-num"' : ''}>${rowName(r)}</th>${cells.join('')}</tr>`;
		})
		.join('');
	return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
};
