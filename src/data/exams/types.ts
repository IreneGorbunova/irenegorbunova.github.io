/**
 * The exams in data: the plan of a variant (`tasks`, shown by exam/TaskTable.astro) and the codifier as a map of topics (`sections`, shown by exam/Topics.astro
 * and printed by scripts/make-exam-pdf.mjs). Sources, ФИПИ 2027, in review/exam/fipi/: ЕГЭ a0 (codifier), a1 (specification), a2 (demo); ОГЭ b2, b0, b1.
 * A link is the path of a chapter under /uchebnik/ with the anchor of its section: «10-klass/kinematika/svobodnoe-padenie#свободное-падение».
 */
export type ExamId = 'ege' | 'oge';

export interface Task {
	no: number;
	/** 1: a short answer, «Бланк ответов № 1»; 2: a written solution, «Бланк ответов № 2» */
	part: 1 | 2;
	about: string;
	answer: string;
	points: number;
	/** What to repeat: chapters, or a whole section of «темы и формулы» («#mehanika»), or all of it («#»). */
	repeat: string[];
}

export interface Formula {
	/** What it is: «Второй закон Ньютона». */
	name: string;
	/** One or more formulas of KaTeX; each stands on its own and never breaks. */
	tex: string[];
	/** Letters that cannot be guessed, conditions; plain text with formulas between dollars. */
	note?: string;
	/** The codifier names the law or the phenomenon without a formula; this one is from the chapter. */
	extra?: true;
}

export interface Topic {
	/** The code of the codifier: «1.2.4» */
	code: string;
	name: string;
	/** a word of the codifier that no chapter explains yet, explained here in one line */
	note?: string;
	formulas?: Formula[];
	links: string[];
}

export interface Group {
	/** The code of the group in the codifier of the ЕГЭ: «1.2»; the ОГЭ has no groups. */
	code?: string;
	title?: string;
	topics: Topic[];
}

export interface Section {
	/** The anchor on the page */
	id: string;
	code: string;
	title: string;
	groups: Group[];
}

export interface Exam {
	id: ExamId;
	/** «ЕГЭ» */
	name: string;
	minutes: number;
	tasks: Task[];
	/** How a mistake in part 1 is counted. */
	partly: string;
	/** What the star at a formula means, and how our letters differ; under the ticks of «темы и формулы» and at the top of its PDF. */
	star: string;
	sections: Section[];
}
