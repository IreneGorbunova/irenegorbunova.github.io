/** All reference tables in the order of the page. */
import { astronomiya } from './astronomiya.ts';
import { ege } from './ege.ts';
import { elektrichestvo } from './elektrichestvo.ts';
import { mehanika } from './mehanika.ts';
import { oge } from './oge.ts';
import { postoyannye } from './postoyannye.ts';
import { teplovye } from './teplovye.ts';
import type { RefTable, TopicId } from './types.ts';
import { volny } from './volny.ts';
import { yadro } from './yadro.ts';

export const TOPICS: { id: TopicId; title: string }[] = [
	{ id: 'postoyannye', title: 'Постоянные и единицы' },
	{ id: 'mehanika', title: 'Механика' },
	{ id: 'teplovye', title: 'Тепловые явления' },
	{ id: 'elektrichestvo', title: 'Электричество' },
	{ id: 'volny', title: 'Волны и свет' },
	{ id: 'yadro', title: 'Атом и ядро' },
	{ id: 'astronomiya', title: 'Астрономия' },
	{ id: 'ege', title: 'ЕГЭ' },
	{ id: 'oge', title: 'ОГЭ' },
];

export const TABLES: RefTable[] = [
	...postoyannye,
	...mehanika,
	...teplovye,
	...elektrichestvo,
	...volny,
	...yadro,
	...astronomiya,
	...ege,
	...oge,
];
