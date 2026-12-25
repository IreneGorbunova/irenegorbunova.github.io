/**
 * ОГЭ 2027. `tasks`: the plan of the variant (b0, appendix 1, pp. 12–15), the kinds of answers and the points (b0, p. 9; b1, p. 6), what a task looks like (b1, pp. 6–18).
 */
import type { Exam } from './types.ts';
import { sections } from './oge-topics.ts';

const NUMBER = 'число';
const ONE = 'одна цифра';
const PLACES = '2 цифры, каждая на своём месте';
const TWO = '2 цифры, порядок любой';
const SOLUTION = '«Дано» и полное решение';

export const OGE: Exam = {
	id: 'oge',
	star: 'Этой формулы в кодификаторе нет, она взята из главы.',
	name: 'ОГЭ',
	minutes: 180,
	// b0, p. 9: № 1, 2, 4, 12, 13 — a missing sign gives 0; № 14 and 16 — one missing leaves 1 point
	partly: 'В заданиях на 2 балла за одну ошибку снимают 1 балл, а за лишнюю цифру ставят 0. В № 1, 2, 4, 12 и 13 ставят 0 и за пропущенную: не знаете одну цифру — впишите любую.',
	tasks: [
		{ no: 1, part: 1, about: 'Физические величины, их единицы, приборы и явления', answer: 'цифры, каждая на своём месте', points: 2, repeat: ['7-klass/vvedenie/fizicheskie-velichiny', '7-klass/vvedenie/chto-izuchaet-fizika'] },
		{ no: 2, part: 1, about: 'Технические устройства и явления, на которых они основаны', answer: 'цифры, каждая на своём месте', points: 2, repeat: ['7-klass/rabota-i-energiya/prostye-mehanizmy', '8-klass/agregatnye-sostoyaniya/teplovye-dvigateli', '8-klass/elektromagnitnye-yavleniya/elektrodvigatel', '9-klass/elektromagnitnoe-pole/yavlenie-elektromagnitnoy-indukcii'] },
		{ no: 3, part: 1, about: 'Какое явление показывает опыт', answer: ONE, points: 1, repeat: ['#'] },
		{ no: 4, part: 1, about: 'Описание опыта: вставить пропущенные слова', answer: 'цифры, каждая на своём месте', points: 2, repeat: ['#'] },
		{ no: 5, part: 1, about: 'Что произойдёт и почему: верный ответ с объяснением', answer: ONE, points: 1, repeat: ['#'] },
		{ no: 6, part: 1, about: 'Расчёт: механические явления', answer: NUMBER, points: 1, repeat: ['#mehanicheskie-yavleniya'] },
		{ no: 7, part: 1, about: 'Расчёт: механические явления', answer: NUMBER, points: 1, repeat: ['#mehanicheskie-yavleniya'] },
		{ no: 8, part: 1, about: 'Расчёт: тепловые явления', answer: NUMBER, points: 1, repeat: ['#teplovye-yavleniya'] },
		{ no: 9, part: 1, about: 'Расчёт: электромагнитные явления', answer: NUMBER, points: 1, repeat: ['#elektromagnitnye-yavleniya'] },
		{ no: 10, part: 1, about: 'Расчёт: электромагнитные явления, свет', answer: NUMBER, points: 1, repeat: ['#elektromagnitnye-yavleniya'] },
		{ no: 11, part: 1, about: 'Состав ядра, ядерные реакции, период полураспада', answer: NUMBER, points: 1, repeat: ['9-klass/atom-i-yadro/sostav-atomnogo-yadra', '9-klass/atom-i-yadro/yadernye-reakcii'] },
		{ no: 12, part: 1, about: 'Механические и тепловые явления: как изменятся величины', answer: PLACES, points: 2, repeat: ['#mehanicheskie-yavleniya', '#teplovye-yavleniya'] },
		{ no: 13, part: 1, about: 'Электромагнитные и квантовые явления: как изменятся величины', answer: PLACES, points: 2, repeat: ['#elektromagnitnye-yavleniya', '#kvantovye-yavleniya'] },
		{ no: 14, part: 1, about: 'График, таблица или схема: два верных утверждения', answer: TWO, points: 2, repeat: ['matematika/grafiki-i-funkcii/grafiki', '8-klass/agregatnye-sostoyaniya/plavlenie', '9-klass/zakony-dvizheniya/pryamolineynoe-dvizhenie'] },
		{ no: 15, part: 1, about: 'Показания приборов, выбор оборудования для опыта', answer: ONE, points: 1, repeat: ['7-klass/vvedenie/fizicheskie-velichiny', '7-klass/vvedenie/tochnost-izmereniy'] },
		{ no: 16, part: 1, about: 'Описание опыта: два верных вывода', answer: TWO, points: 2, repeat: ['7-klass/vvedenie/chto-izuchaet-fizika'] },
		{ no: 17, part: 2, about: 'Экспериментальное задание с приборами', answer: 'рисунок или схема, формула, измерения с погрешностью, результат или вывод', points: 3, repeat: ['7-klass/vvedenie/tochnost-izmereniy', '7-klass/davlenie/arhimedova-sila', '7-klass/rabota-i-energiya/prostye-mehanizmy', '8-klass/elektricheskie-yavleniya/zakon-oma', '8-klass/svetovye-yavleniya/linzy'] },
		{ no: 18, part: 2, about: 'Вопрос по тексту о физическом явлении или устройстве', answer: 'ответ и объяснение', points: 2, repeat: ['#'] },
		{ no: 19, part: 2, about: 'Качественная задача: механика, тепловые или электромагнитные явления', answer: 'ответ и объяснение', points: 2, repeat: ['#mehanicheskie-yavleniya', '#teplovye-yavleniya', '#elektromagnitnye-yavleniya'] },
		{ no: 20, part: 2, about: 'Расчётная задача', answer: SOLUTION, points: 3, repeat: ['#mehanicheskie-yavleniya', '#teplovye-yavleniya', '#elektromagnitnye-yavleniya'] },
		{ no: 21, part: 2, about: 'Сложная расчётная задача', answer: SOLUTION, points: 3, repeat: ['#mehanicheskie-yavleniya', '#teplovye-yavleniya', '#elektromagnitnye-yavleniya'] },
		{ no: 22, part: 2, about: 'Сложная расчётная задача, в которой соединяются разные темы', answer: SOLUTION, points: 3, repeat: ['#mehanicheskie-yavleniya', '#teplovye-yavleniya', '#elektromagnitnye-yavleniya'] },
	],
	sections,
};
