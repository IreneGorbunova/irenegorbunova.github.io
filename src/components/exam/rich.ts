/** A note of src/data/exams/: plain text with formulas between dollars; a number stays with its unit. Used by Topics.astro and scripts/make-exam-pdf.mjs. */
import { m } from './parts.ts';

export const rich = (s: string): string =>
	s
		.split('$')
		// the odd parts stood between dollars
		.map((part, i) => (i % 2 ? m(part) : part.replace(/(\d) %/g, '$1\u00a0%')))
		.join('');
