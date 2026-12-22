/**
 * The shape of the reference tables («Справочные материалы») and the notation of their cells.
 *
 * Cells are plain strings, printed as in school books: a decimal comma, a space between thousands («13 600»), a dash
 * «–» in ranges and a minus «−» in front of a number. Powers and indices are written «10^6», «м/с^2», «10^{-3}», «T_0»,
 * «Cu^{2+}»: one character or a group in braces. The page turns them into <sup>/<sub> or into Unicode.
 */
import type { SourceId } from './sources.ts';

export type TopicId = 'postoyannye' | 'mehanika' | 'teplovye' | 'elektrichestvo' | 'volny' | 'yadro' | 'astronomiya' | 'ege' | 'oge';

export interface Column {
	title: string;
	/** Letter of the quantity: «ρ», «c», «T_{1/2}». */
	symbol?: string;
	/** Unit of every number of the column, unless the row has its own. */
	unit?: string;
	/** Letters, formulas and words, not numbers: the unit of a row does not belong to these cells. */
	text?: true;
	/** Letters of quantities, printed in italics. */
	letters?: true;
}

export interface Row {
	/** The first cell. In a table of substances: the name of the substance, the same in all tables. */
	name: string;
	/** Condition or kind, printed after the name in brackets: «при 100 °C». */
	detail?: string;
	/** Names under which the search finds the row, when they differ from `name` («сталь, железо», «воды»). */
	keys?: string[];
	/** The name stands in the genitive case, as in the exam sheets: «Плотность» + «бензина». */
	genitive?: true;
	/** One string per column; an empty string is an empty cell. */
	values: string[];
	/** Unit of the numbers of this row, when the rows of one column have different units. */
	unit?: string;
}

export interface SourceRef {
	id: SourceId;
	/** Page and number of the table in that source. */
	at: string;
}

export interface RefTable {
	/** Anchor on the page; unique. */
	id: string;
	topic: TopicId;
	title: string;
	/** Heading of the first column. */
	head: string;
	columns: Column[];
	rows: Row[];
	/** The rows are substances, so that the card of a substance collects them. */
	substances?: boolean;
	/** Many columns: the table scrolls inside its frame, its first column stays. */
	wide?: boolean;
	/** Many rows: the table scrolls inside its frame, its head stays. */
	tall?: boolean;
	/** Shown under the table: conditions, one or two short sentences. */
	note?: string;
	/** Chapters: «8-klass/teplovye-yavleniya/kolichestvo-teploty#удельная-теплоёмкость». */
	links: string[];
	/** For us, not shown: where the values were read. */
	sources: SourceRef[];
	/** For us, not shown: differences between the sources and the choice made. */
	sourceNote?: string;
}
