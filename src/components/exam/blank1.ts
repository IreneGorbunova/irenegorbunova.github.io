/**
 * What becomes of an answer in the cells of «Бланк ответов № 1» (Blank1.astro, BlankChange.astro). Every message rests on a rule:
 *   [Б] review/exam/fipi/c0-blanki-2026.pdf, p. 21–23 (Рособрнадзор, 02.02.2026 № 04-20): first cell, allowed characters, no common fraction, expression or
 *       unit, a comma, separators of a sequence are ignored, the fields for a changed answer;
 *   [Д] a2.pdf (demo ЕГЭ 2027) p. 3, 5, 14 and b1.pdf (demo ОГЭ 2027) p. 3, 6: what is written for which task, № 19 without a space;
 *   [С] a1.pdf (specification ЕГЭ) p. 11, b0.pdf (ОГЭ) p. 8–9: the answer has the form of the instruction and is the same as the model answer; points for one slip.
 */

/** number: a number · order: digits of a table, the order counts · any: numbers of statements, the order does not count · pair: value and error, № 19 of the ЕГЭ */
export type Kind = 'number' | 'order' | 'any' | 'pair';
export interface Task {
	kind: Kind;
	/** the right row of cells, with «-» for the minus */
	key: string;
	/** points for the task */
	max: number;
	/** ОГЭ: what is said there about extra signs is stricter than on the ЕГЭ ([С] b0 p. 9: an answer with more signs than asked gets 0) */
	strict?: boolean;
	/** wrong numbers that are to be expected → what went wrong (HTML) */
	slips?: Record<string, string>;
}
export interface Verdict {
	/** right · taken, but written against the instruction · against the rules, the outcome is not in them · a part of the points · not taken */
	level: 'ok' | 'warn' | 'rule' | 'part' | 'bad';
	/** what is wrong, one sentence each (HTML) */
	notes: string[];
	/** what the computer takes from the cells */
	read: string;
}

/** Every dash of a keyboard is the minus of the sheet. */
export const plain = (s: string): string => s.replace(/[\u2010-\u2015\u2212\u00ad]/g, '-').replace(/\u00a0/g, ' ');
/** As it is shown: a real minus. */
export const shown = (s: string): string => s.replace(/-/g, '−').replace(/</g, '&lt;');

const NOTE = {
	first: 'Первая клетка пустая. Ответ пишут с первой клетки.',
	unit: 'Единицы, знак градуса и проценты в бланк не пишут.',
	letters: 'Буквы переносить не нужно, только цифры.',
	formula: 'Нужно только число, без буквы величины и знака «=».',
	expression: 'Выражение писать нельзя. Число записывают целиком, без множителя и степени.',
	fraction: 'Обыкновенную дробь писать нельзя, нужна десятичная.',
	point: 'Стоит точка. В десятичной дроби ставят запятую.',
	plusMinus: 'Знака «±» в бланке нет. Два числа пишут подряд.',
	plus: 'Знака «+» в бланке нет. Положительное число пишут без знака.',
	gap: 'Между символами осталась пустая клетка.',
	pairGap: 'Между числами осталась пустая клетка. Второе число начинают сразу после первого.',
	pairDash: 'Между числами стоит минус или тире. Второе число начинают сразу после первого.',
	minus: 'Минус стоит не на своём месте: он бывает только перед числом.',
	letterO: 'Вместо нуля стоит буква «О».',
	other: 'Есть символ, которого нет в образце. Для ответа по физике нужны только цифры, запятая и минус.',
};

const digits = (s: string) => s.replace(/\D/g, '');
const sorted = (s: string) => [...s].sort().join('');

const sequence = (body: string, task: Task, notes: string[]): Verdict => {
	const separators = /[\s,;.-]/g;
	const read = body.replace(separators, '');
	if (/[a-zа-яё]/i.test(read)) notes.push(NOTE.letters);
	else if (/\D/.test(read)) notes.push(NOTE.other);
	if (notes.length) return { level: 'bad', notes, read };
	if (read !== body) notes.push(task.strict ? 'Цифры пишут подряд, без пробелов и запятых. На ОГЭ за лишние символы могут поставить 0&nbsp;баллов.' : 'Пробелы, запятые и другие разделители компьютер пропустит. По инструкции их не ставят.');
	const taken: Verdict = { level: !notes.length ? 'ok' : task.strict ? 'rule' : 'warn', notes, read };
	if (read === task.key || (task.kind === 'any' && sorted(read) === sorted(task.key))) return taken;

	if (task.kind === 'any') {
		const rest = [...task.key];
		let extra = 0;
		for (const c of read) {
			const at = rest.indexOf(c);
			if (at < 0) extra++;
			else rest.splice(at, 1);
		}
		if (task.strict && read.length > task.key.length) return { level: 'bad', read, notes: [...notes, 'Цифр больше, чем нужно: на ОГЭ за такой ответ 0&nbsp;баллов.'] };
		// [С] a1 p. 11: one wrong, one extra or one missing number leaves 1 point of 2; b0 p. 9: one wrong or one missing
		if (task.max > 1 && extra <= 1 && rest.length <= 1)
			return { level: 'part', read, notes: [...notes, extra && rest.length ? 'Один номер не тот.' : extra ? 'Один номер лишний.' : 'Не хватает одного номера.'] };
		return { level: 'bad', read, notes: [...notes, extra && !rest.length ? 'Есть лишний номер.' : rest.length && !extra ? 'Не хватает номеров.' : 'Номера не те, что в условии.'] };
	}
	if (read.length > task.key.length) return { level: 'bad', read, notes: [...notes, 'Цифр больше, чем букв в таблице: за такой ответ 0&nbsp;баллов.'] };
	// [С] a1 p. 11, b0 p. 9: 1 point only for one wrong sign, «во всех других случаях» 0
	if (read.length < task.key.length)
		return { level: 'bad', read, notes: [...notes, 'Цифр меньше, чем букв в таблице: за такой ответ 0&nbsp;баллов. Не знаете одну цифру — впишите любую: за одну неверную снимают только 1&nbsp;балл.'] };
	const wrong = [...task.key].filter((c, i) => read[i] !== c).length;
	if (task.max > 1 && wrong === 1) return { level: 'part', read, notes: [...notes, 'Одна цифра не та.'] };
	return { level: 'bad', read, notes: [...notes, sorted(read) === sorted(task.key) ? 'Цифры верные, но стоят не на своих местах: сначала цифра для&nbsp;А, потом для&nbsp;Б и&nbsp;В.' : 'Цифры не те, что в таблице.'] };
};

const pair = (body: string, task: Task, notes: string[]): Verdict => {
	if (/[a-zа-яё]/i.test(body)) notes.push(NOTE.unit);
	let rest = body.replace(/\s*[a-zа-яё]+\s*(?=\)?$)/i, '');
	if (/[±+]/.test(rest)) notes.push(NOTE.plusMinus);
	else if (/\d\s*-\s*\d/.test(rest)) notes.push(NOTE.pairDash);
	else if (/\d\s+\d/.test(rest)) notes.push(NOTE.pairGap);
	if (/[()]/.test(rest)) notes.push('Скобок в бланке нет.');
	if (/\./.test(rest)) notes.push(NOTE.point);
	rest = rest.replace(/[\s±+()-]/g, '').replace(/\./g, ',');
	if (rest === task.key && !notes.length) return { level: 'ok', notes, read: body };
	if (rest === task.key && notes.length === 1 && notes[0] === NOTE.unit) return { level: 'rule', notes, read: body };
	if (rest !== task.key) {
		const slip = task.slips?.[rest];
		if (slip) notes.push(slip);
		else if (/[^\d,]/.test(rest)) notes.push(NOTE.other);
		else if (digits(rest) === digits(task.key)) notes.push('Запятые стоят не на своих местах. Запятая нужна только внутри каждого числа.');
		else if (!notes.length || digits(rest) !== digits(task.key)) notes.push('Числа не те, что в условии.');
	}
	return { level: 'bad', notes, read: body };
};

const number = (body: string, task: Task, notes: string[]): Verdict => {
	let rest = body;
	const equals = /^[^=]*=\s*/.exec(rest);
	if (equals) {
		notes.push(NOTE.formula);
		rest = rest.slice(equals[0].length);
	}
	if (/(^|[\d,-])[oо](?=[\d,]|$)/i.test(rest)) {
		notes.push(NOTE.letterO);
		rest = rest.replace(/[oо]/gi, '0');
	}
	const expression = /[·*×^]|\d\s*[xх]\s*\d|\d[eе][-\d]|\d[⁰¹²³⁴-⁹]/i.test(rest);
	if (expression) notes.push(NOTE.expression);
	else {
		const unit = /\s*[a-zа-яё°º%'′].*$/i.exec(rest);
		if (unit) {
			notes.push(NOTE.unit);
			rest = rest.slice(0, unit.index);
		}
	}
	if (/\d\s*[/:]\s*\d|[¼-¾]/.test(rest)) notes.push(NOTE.fraction);
	if (/^\+/.test(rest)) {
		notes.push(NOTE.plus);
		rest = rest.slice(1);
	}
	if (/\d\.\d|^-?\.\d/.test(rest)) notes.push(NOTE.point);
	if (/[\d,.-]\s+[\d,.]/.test(rest)) notes.push(NOTE.gap);
	rest = rest.replace(/\s/g, '').replace(/\./g, ',');
	if (!expression && /[\d,]-/.test(rest)) {
		notes.push(NOTE.minus);
		return { level: 'bad', notes, read: body };
	}
	if (rest === task.key && !notes.length) return { level: 'ok', notes, read: body };
	// [Б] p. 22 «не будут учитываться при оценивании», [С] a1 p. 11 «полностью совпадает»: what becomes of a unit the rules do not say
	if (rest === task.key && notes.length === 1 && notes[0] === NOTE.unit) return { level: 'rule', notes, read: body };
	if (/^-?\d*(,\d*)?$/.test(rest) && rest !== task.key) {
		const value = Number(rest.replace(',', '.'));
		const key = Number(task.key.replace(',', '.'));
		const slip = task.slips?.[rest];
		if (slip) notes.push(slip);
		else if (!digits(rest)) notes.push('Числа в клетках нет.');
		else if (value === key) notes.push(/^-?,/.test(rest) ? 'Перед запятой пропущен ноль.' : 'Есть лишний ноль или запятая. Ответ должен полностью совпасть с эталоном.');
		else if (value === -key) notes.push(key < 0 ? 'Потерян минус. Для него своя клетка.' : 'Минус лишний.');
		else if (digits(rest) === digits(task.key)) notes.push('Запятая потеряна или стоит не на своём месте. Для неё своя клетка.');
		else notes.push('Число не то, что в условии.');
	} else if (!notes.length) notes.push(NOTE.other);
	return { level: 'bad', notes, read: body };
};

export const check = (raw: string, task: Task): Verdict => {
	const text = plain(raw).replace(/\+\s*-/, '±').trimEnd();
	const body = text.trimStart();
	if (!body) return { level: 'bad', notes: ['Клетки пустые.'], read: '' };
	const verdict = (task.kind === 'number' ? number : task.kind === 'pair' ? pair : sequence)(body, task, []);
	if (body === text) return verdict;
	// [Б] p. 8, 21: every field is filled from its first cell. What the program does otherwise the rules do not say.
	return { ...verdict, level: verdict.level === 'ok' || verdict.level === 'warn' ? 'rule' : verdict.level, notes: [NOTE.first, ...verdict.notes] };
};

/** What the computer takes for a task after «Замена ошибочных ответов» ([Б] p. 23). */
export const change = (no: string, answer: string, crossed: boolean, task: { no: string; was: string; key: string }): { level: 'ok' | 'bad' | 'same'; read: string; note: string } => {
	const field = plain(no).trimEnd();
	const text = plain(answer).trim();
	const kept = shown(task.was);
	if (crossed) return { level: 'same', read: kept, note: 'Номер зачёркнут, прежний ответ остаётся в силе. Для замены есть другие строки, всего их шесть.' };
	if (!field && !text) return { level: 'same', read: kept, note: 'Замены пока нет.' };
	if (!field) return { level: 'bad', read: kept, note: 'Не указан номер задания: ответ некуда поставить.' };
	if (field !== field.trim()) return { level: 'bad', read: kept, note: 'Номер от 1 до 9 пишут в первой клетке, вторую оставляют пустой.' };
	if (!/^[1-9]\d?$/.test(field)) return { level: 'bad', read: kept, note: 'В первых двух клетках стоит только номер задания: 1, 2, 3 … без нуля впереди.' };
	if (field !== task.no)
		return { level: 'bad', read: kept, note: text ? `Заменится ответ на задание №&nbsp;${field}, а не №&nbsp;${task.no}. Неверный номер зачёркивают.` : `Ответ на задание №&nbsp;${field} станет пустым: номер указан, а нового ответа нет. Неверный номер зачёркивают.` };
	if (!text) return { level: 'bad', read: 'пусто', note: 'Номер указан, а нового ответа нет. Задание посчитают невыполненным. Впишите ответ или зачеркните номер.' };
	const { level, notes } = check(answer, { kind: 'number', key: task.key, max: 1 });
	return level === 'ok' ? { level, read: shown(text), note: 'Ответ заменён. Прежнюю запись исправлять не нужно.' } : { level: 'bad', read: shown(text), note: notes.join(' ') };
};
