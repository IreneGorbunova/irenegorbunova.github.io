/**
 * ЕГЭ 2027. `tasks`: the plan of the variant (a1, appendix, pp. 14–16), the kinds of answers and the points (a1, pp. 11–12; a2, pp. 3, 18), what a task looks like
 * (a2, pp. 6–17). No. 21 and 23: the plan names one section each (3 and 2), table 1 of the same file (p. 6) more; the plan and the demo are followed here.
 */
import type { Exam } from './types.ts';
import { sections } from './ege-topics.ts';

const NUMBER = 'число';
const CHOICE = '2 или 3 цифры, порядок любой';
const PLACES = '2 цифры, каждая на своём месте';
const FULL = 'полное решение';

export const EGE: Exam = {
	id: 'ege',
	// c4, p. 11 (notes 1 and 2), p. 24 (remark 2)
	star: 'Этой формулы в кодификаторе нет, она взята из главы: в решении № 22–26 её сначала выводят или объясняют, откуда она. Буквы — как в учебнике. Если в кодификаторе другая, это сказано у формулы, и в решении такую букву описывают словами.',
	name: 'ЕГЭ',
	minutes: 235,
	partly: 'В заданиях на 2 балла за одну ошибку снимают 1 балл. В № 6, 10, 15 и 17 за лишнюю или пропущенную цифру ставят 0: не знаете одну — впишите любую.',
	tasks: [
		{ no: 1, part: 1, about: 'Равномерное и равноускоренное движение, графики', answer: NUMBER, points: 1, repeat: ['10-klass/kinematika/ravnouskorennoe-dvizhenie'] },
		{ no: 2, part: 1, about: 'Второй закон Ньютона, силы тяготения, упругости и трения', answer: NUMBER, points: 1, repeat: ['10-klass/dinamika/dinamika-zakony-nyutona', '10-klass/dinamika/sily-v-mehanike', '10-klass/dinamika/uprugost-i-trenie'] },
		{ no: 3, part: 1, about: 'Импульс, работа, энергия, законы сохранения', answer: NUMBER, points: 1, repeat: ['10-klass/zakony-sohraneniya/impuls', '10-klass/zakony-sohraneniya/mehanicheskaya-energiya', '10-klass/zakony-sohraneniya/zakon-sohraneniya-mehanicheskoy-energii'] },
		{ no: 4, part: 1, about: 'Равновесие и момент силы, давление жидкости, сила Архимеда, маятники, волны, звук', answer: NUMBER, points: 1, repeat: ['10-klass/statika/ravnovesie-tel', '7-klass/davlenie/davlenie-v-zhidkosti', '7-klass/davlenie/arhimedova-sila', '11-klass/kolebaniya-i-volny/mehanicheskie-kolebaniya', '11-klass/kolebaniya-i-volny/mehanicheskie-volny'] },
		{ no: 5, part: 1, about: 'Механика: все верные утверждения об опыте или процессе', answer: CHOICE, points: 2, repeat: ['#mehanika'] },
		{ no: 6, part: 1, about: 'Механика: как изменятся величины или что чему соответствует', answer: PLACES, points: 2, repeat: ['#mehanika'] },
		{ no: 7, part: 1, about: 'Температура и энергия молекул, уравнение Менделеева — Клапейрона, изопроцессы', answer: NUMBER, points: 1, repeat: ['10-klass/molekulyarnaya-fizika/osnovy-mkt', '10-klass/molekulyarnaya-fizika/gazovye-zakony'] },
		{ no: 8, part: 1, about: 'Нагревание, плавление, кипение, работа газа, первый закон термодинамики, КПД', answer: NUMBER, points: 1, repeat: ['8-klass/teplovye-yavleniya/kolichestvo-teploty', '8-klass/agregatnye-sostoyaniya/plavlenie', '8-klass/agregatnye-sostoyaniya/isparenie-i-kipenie', '10-klass/molekulyarnaya-fizika/osnovy-termodinamiki'] },
		{ no: 9, part: 1, about: 'Молекулярная физика: все верные утверждения', answer: CHOICE, points: 2, repeat: ['#molekulyarnaya-fizika'] },
		{ no: 10, part: 1, about: 'Молекулярная физика: как изменятся величины или что чему соответствует', answer: PLACES, points: 2, repeat: ['#molekulyarnaya-fizika'] },
		{ no: 11, part: 1, about: 'Закон Кулона, сила тока, закон Ома, работа и мощность тока', answer: NUMBER, points: 1, repeat: ['10-klass/elektrodinamika/elektrostatika', '10-klass/elektrodinamika/zakony-postoyannogo-toka'] },
		{ no: 12, part: 1, about: 'Сила Ампера, сила Лоренца, закон электромагнитной индукции, индуктивность, энергия поля катушки', answer: NUMBER, points: 1, repeat: ['11-klass/elektrodinamika/magnitnoe-pole', '11-klass/elektrodinamika/sila-lorenca', '11-klass/elektrodinamika/elektromagnitnaya-indukciya', '11-klass/elektrodinamika/samoindukciya'] },
		{ no: 13, part: 1, about: 'Колебательный контур, отражение света, плоское зеркало, линза', answer: NUMBER, points: 1, repeat: ['11-klass/kolebaniya-i-volny/elektromagnitnye-kolebaniya', '8-klass/svetovye-yavleniya/otrazhenie-sveta', '11-klass/optika/zakony-otrazheniya-i-prelomleniya', '11-klass/optika/opticheskie-pribory'] },
		{ no: 14, part: 1, about: 'Электродинамика: все верные утверждения', answer: CHOICE, points: 2, repeat: ['#elektrodinamika'] },
		{ no: 15, part: 1, about: 'Электродинамика: как изменятся величины или что чему соответствует', answer: PLACES, points: 2, repeat: ['#elektrodinamika'] },
		{ no: 16, part: 1, about: 'Состав атома и ядра, ядерные реакции, период полураспада', answer: NUMBER, points: 1, repeat: ['9-klass/atom-i-yadro/sostav-atomnogo-yadra', '9-klass/atom-i-yadro/yadernye-reakcii'] },
		{ no: 17, part: 1, about: 'Квантовая физика: как изменятся величины или что чему соответствует', answer: PLACES, points: 2, repeat: ['#kvantovaya-fizika'] },
		{ no: 18, part: 1, about: 'Все разделы: верные утверждения о явлениях, величинах и законах', answer: CHOICE, points: 2, repeat: ['#'] },
		{ no: 19, part: 1, about: 'Показания прибора с погрешностью', answer: 'два числа подряд, без пробела', points: 1, repeat: ['7-klass/vvedenie/tochnost-izmereniy'] },
		{ no: 20, part: 1, about: 'Две установки, которые подходят для опыта', answer: '2 цифры, порядок любой', points: 1, repeat: ['7-klass/vvedenie/chto-izuchaet-fizika#наблюдения-и-опыты'] },
		{ no: 21, part: 2, about: 'Качественная задача по электродинамике: ответ и объяснение', answer: 'полное объяснение', points: 3, repeat: ['#elektrodinamika'] },
		{ no: 22, part: 2, about: 'Расчётная задача по механике о практической ситуации', answer: FULL, points: 2, repeat: ['#mehanika'] },
		{ no: 23, part: 2, about: 'Расчётная задача по молекулярной физике и термодинамике', answer: FULL, points: 2, repeat: ['#molekulyarnaya-fizika'] },
		{ no: 24, part: 2, about: 'Сложная задача по молекулярной физике и термодинамике', answer: FULL, points: 3, repeat: ['#molekulyarnaya-fizika'] },
		{ no: 25, part: 2, about: 'Сложная задача по электродинамике', answer: FULL, points: 3, repeat: ['#elektrodinamika'] },
		{ no: 26, part: 2, about: 'Сложная задача по механике с обоснованием: кинематика, динамика, статика, законы сохранения', answer: 'обоснование и полное решение', points: 4, repeat: ['#mehanika'] },
	],
	sections,
};
