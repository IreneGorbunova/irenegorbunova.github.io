/** The full samples: solutions as a pupil writes them, with notes by the criteria. The numbers were computed a second time. */
import type { Variant } from '../parts';
import { archimedes, spring } from './draw';
import { given, t, table } from './html';

const pic = (svg: string) => `<div class="og-draw">${svg}</div>`;

// cylinder № 4 of the set № 1: 34 cm³, 95 g. In air 0,93 Н, in water 0,60 Н; the dynamometer № 1 has 0,02 Н per division
const FA = {
	draw: { html: pic(archimedes()), note: 'рисунок: видно, где измерены <i>P</i> и <i>P</i><sub>1</sub>' },
	formula: { html: t`F_{\text{А}} = P - P_1`, note: 'формула искомой величины' },
	read: { html: `${t`P = (0{,}94 \pm 0{,}02)\text{ Н}`}<br>${t`P_1 = (0{,}60 \pm 0{,}02)\text{ Н}`}`, note: 'оба прямых измерения с погрешностью из условия' },
	result: { html: t`F_{\text{А}} = 0{,}94 - 0{,}60 = 0{,}34\text{ Н}`, note: 'результат с единицей; его погрешность считать не нужно' },
};
export const archimedesVariants: Variant[] = [
	{ points: 3, steps: [FA.draw, FA.formula, FA.read, FA.result], verdict: 'Есть все четыре части ответа.' },
	{ points: 2, steps: [{ html: '', note: 'рисунка нет', kind: 'loss' }, FA.formula, FA.read, FA.result], verdict: 'Измерения верны, не хватает одной части.' },
	{
		points: 1,
		steps: [{ html: '', note: 'рисунка нет', kind: 'loss' }, FA.read, { html: t`0{,}94 - 0{,}60 = 0{,}34`, note: 'нет формулы и единицы', kind: 'loss' }],
		verdict: 'Балл дан только за верные измерения.',
	},
];

// spring № 1 of the set № 2, 50 Н/м; loads of 100 g: 0,98, 1,96, 2,94 Н and 19,6, 39,2, 58,8 мм
const HEAD = ['Число грузов', `${t`F_{\text{упр}}`}, Н`, `${t`\Delta l`}, мм`];
const SP = {
	draw: { html: `${pic(spring(3))}${t`F_{\text{упр}} = P`}, груз висит неподвижно`, note: 'рисунок и способ измерения' },
	table: { html: table(HEAD, ['1', '1,0 ± 0,1', '20 ± 2'], ['2', '2,0 ± 0,1', '39 ± 2'], ['3', '2,9 ± 0,1', '59 ± 2']), note: 'три измерения обеих величин, все с погрешностями' },
	end: { html: 'Вывод: при увеличении удлинения пружины сила упругости увеличивается прямо пропорционально удлинению.', note: 'вывод о той зависимости, о которой спрашивали' },
};
export const springVariants: Variant[] = [
	{ points: 3, steps: [SP.draw, SP.table, SP.end], verdict: 'Есть все три части ответа. Вместо таблицы можно построить график, но погрешности нужны и на нём.' },
	{ points: 2, steps: [SP.draw, SP.table, { html: 'Вывод: жёсткость пружины 50&nbsp;Н/м.', note: 'спрашивали о зависимости, а не о жёсткости', kind: 'loss' }], verdict: 'Рисунок и измерения верны, вывода о зависимости нет.' },
	{
		points: 1,
		steps: [
			SP.draw,
			{
				html: table(HEAD, ['1', '1,0 ± 0,1', '20 ± 2'], ['2', '2,0 ± 0,1', '39 ± 2'], ['3', '2,9 ± 0,1', '<b>95</b> ± 2']),
				note: 'в третьей строке записана длина пружины, а не удлинение',
				kind: 'loss',
			},
			SP.end,
		],
		verdict: 'Рисунок есть, но одно из измерений неверно.',
	},
];

export const bottleVariants: Variant[] = [
	{
		points: 2,
		steps: [
			{ html: '1. Стенки бутылки вомнутся.', note: 'ответ на вопрос' },
			{ html: '2. На морозе воздух в бутылке охлаждается. Его молекулы движутся медленнее и ударяют о стенки реже и слабее, поэтому давление воздуха в бутылке уменьшается.', note: 'явление и его причина' },
			{ html: 'Атмосферное давление снаружи осталось прежним. Теперь оно больше давления внутри и вдавливает стенки.', note: 'связь с ответом: сравнили два давления' },
		],
		verdict: 'Верный ответ и полное обоснование.',
	},
	{
		points: 1,
		steps: [
			{ html: '1. Стенки бутылки вомнутся.', note: 'ответ на вопрос' },
			{ html: '2. Давление газа зависит от температуры, а на морозе холодно.', note: 'закон назван, но не сказано, как изменилось давление и что давит на стенки', kind: 'loss' },
		],
		verdict: 'Ответ верный, обоснования недостаточно.',
	},
	{
		points: 0,
		steps: [{ html: 'Вомнутся.', note: 'в вопросе названы два варианта; один ответ без пояснения балла не даёт', kind: 'loss' }],
		verdict: 'Обоснования нет.',
	},
];

// useful work 26 400 Дж, all the work 44 000 Дж, power 1100 Вт, current 5 А
const WINCH = {
	laws: { html: `${t`\eta = \dfrac{A_{\text{п}}}{A_{\text{з}}}`}, ${t`\;A_{\text{п}} = mgh`}, ${t`\;A_{\text{з}} = UIt`}`, note: 'все нужные формулы' },
	solve: { html: `${t`\eta = \dfrac{mgh}{UIt}`} ${t`\;\Rightarrow\; I = \dfrac{mgh}{\eta Ut}`}`, note: 'преобразования' },
};
const data = (mass: string) => given(`${t`I`} — ?`, mass, t`h = 8\text{ м}`, t`t = 40\text{ с}`, t`U = 220\text{ В}`, t`\eta = 60\,\% = 0{,}6`, t`g = 10\text{ м/с}^2`);
const RIGHT = data(t`m = 0{,}33\text{ т} = 330\text{ кг}`);
export const winchVariants: Variant[] = [
	{
		points: 3,
		steps: [
			{ html: RIGHT, note: 'краткое условие, единицы в СИ' },
			WINCH.laws,
			WINCH.solve,
			{ html: t`I = \dfrac{330 \cdot 10 \cdot 8}{0{,}6 \cdot 220 \cdot 40} = 5\text{ А}`, note: 'подстановка и расчёт' },
			{ html: 'Ответ: 5&nbsp;А.', note: 'ответ с единицей' },
		],
		verdict: 'Есть всё, что требуют критерии.',
	},
	{
		points: 2,
		steps: [
			{ html: data(t`m = 0{,}33\text{ т}`), note: 'тонны не переведены в килограммы', kind: 'loss' },
			WINCH.laws,
			WINCH.solve,
			{ html: t`I = \dfrac{0{,}33 \cdot 10 \cdot 8}{0{,}6 \cdot 220 \cdot 40} = 0{,}005\text{ А}`, note: 'расчёт с этими числами верный', kind: 'say' },
			{ html: 'Ответ: 0,005&nbsp;А.' },
		],
		verdict: 'Ответ неверный, но за ошибку в единицах снимают только один балл.',
	},
	{
		points: 1,
		steps: [
			{ html: RIGHT, note: 'краткое условие, единицы в СИ' },
			{ html: `${t`\eta = \dfrac{A_{\text{з}}}{A_{\text{п}}}`}, ${t`\;A_{\text{п}} = mgh`}, ${t`\;A_{\text{з}} = UIt`}`, note: 'формула КПД перевёрнута', kind: 'loss' },
			{ html: `${t`\eta = \dfrac{UIt}{mgh}`} ${t`\;\Rightarrow\; I = \dfrac{\eta mgh}{Ut}`}` },
			{ html: t`I = \dfrac{0{,}6 \cdot 330 \cdot 10 \cdot 8}{220 \cdot 40} = 1{,}8\text{ А}` },
			{ html: 'Ответ: 1,8&nbsp;А.' },
		],
		verdict: 'Записаны все формулы, в одной из них ошибка.',
	},
	{
		points: 0,
		steps: [
			{ html: RIGHT, note: 'краткое условие, единицы в СИ' },
			{ html: '330 · 10 · 8 = 26 400<br>26 400 : 0,6 = 44 000<br>44 000 : 40 : 220 = 5', note: 'ни одной формулы в буквах', kind: 'loss' },
			{ html: 'Ответ: 5&nbsp;А.', note: 'ответ верный', kind: 'say' },
		],
		verdict: 'Верный ответ без формул баллов не даёт.',
	},
];
