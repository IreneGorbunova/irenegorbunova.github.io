/**
 * ЕГЭ in physics: the test mark for every sum of primary points, 0 … 45. Рособрнадзор sets the scale anew every spring, after the early exam (renew it in April–May).
 * 2026: «Соответствие между первичными баллами и тестовыми баллами ЕГЭ», table 6, set by the decisions of 30.03, 06.04, 10.04 and 17.04.2026; all 46 pairs compared with the document.
 */
export const SCALE = {
	year: 2026,
	source: 'https://obrnadzor.gov.ru/wp-content/uploads/2026/04/tabliczy-sootvetstviya-pervichnyh-i-testovyh-ballov-ege.pdf',
	// prettier-ignore
	test: [
		0, 5, 9, 14, 18, 23, 27, 32, 36, 39,
		41, 43, 44, 46, 48, 49, 51, 53, 54, 56,
		58, 59, 61, 62, 64, 65, 67, 68, 70, 71,
		73, 74, 76, 77, 79, 80, 82, 84, 86, 88,
		90, 92, 94, 96, 98, 100,
	],
	/** the least mark that counts as passed (the same document, table 2) */
	pass: 36,
	/** the least mark for the universities of the Ministry of Science and Higher Education, admission of 2027 (order 1010, 12 Nov 2026; «Путь учёного») */
	entry: 41,
};

/**
 * ОГЭ in physics: primary points → the mark, 39 points at most. A recommendation of Рособрнадзор to the regions, sent every February (renew it then).
 * 2026: letter № 02-20 of 25.02.2026, appendix 1, table 4 (it replaced № 04-44 of 18.02.2026, the same for physics).
 */
export const MARKS = {
	year: 2026,
	source: 'https://doc.fipi.ru/oge/normativno-pravovye-dokumenty/02-20_25.02.2026.pdf',
	/** the mark, the least and the greatest number of points */
	marks: [
		[2, 0, 9],
		[3, 10, 19],
		[4, 20, 29],
		[5, 30, 39],
	],
	/** the least number of points recommended for a class with extended physics (the same place) */
	profile: 26,
};
