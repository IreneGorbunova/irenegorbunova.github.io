/** The graphs of LineLab: their axes, the first places of the two points and what the slope and the value at zero mean. */
import { num, type PlaneSpec, type Pt } from '../../math/plane';

export interface LineCase {
	button: string;
	spec: PlaneSpec;
	from: [Pt, Pt];
	kind: 'motion' | 'source' | 'spring';
}
const box: PlaneSpec['box'] = [44, 32, 268, 204];
export const CASES: LineCase[] = [
	{
		button: 'Движение',
		kind: 'motion',
		spec: { box, x: { max: 10, step: 1, every: 2, letter: 't', unit: 'с' }, y: { max: 40, step: 5, every: 2, letter: 'x', unit: 'м' } },
		from: [[2, 10], [7, 25]],
	},
	{
		button: 'Источник тока',
		kind: 'source',
		spec: { box, x: { max: 5, step: 0.5, every: 2, letter: 'I', unit: 'А' }, y: { max: 12, step: 1, every: 2, letter: 'U', unit: 'В' } },
		from: [[1, 10], [4, 7]],
	},
	{
		button: 'Пружина',
		kind: 'spring',
		spec: { box, x: { max: 10, step: 1, every: 2, letter: 'x', unit: 'см' }, y: { max: 20, step: 2, every: 2, letter: 'F', unit: 'Н' } },
		from: [[2, 4], [8, 16]],
	},
];

/** The line through two points: y = b0 + kx. */
export const lineOf = ([x1, y1]: Pt, [x2, y2]: Pt) => {
	const k = (y2 - y1) / (x2 - x1);
	return { k, b0: y1 - k * x1 };
};

/** «=» or, for a value that `num` rounds, «≈» */
export const sign = (...values: number[]) => (values.every((x) => Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-6) ? '=' : '≈');

const v = (x: number, unit: string) => `<span class="nw">${num(x)}&nbsp;${unit}</span>`;
export const meaningOf = ({ kind }: LineCase, k: number, b0: number): string => {
	if (kind === 'motion') return `Наклон — это проекция скорости, ${v(k, 'м/с')}. При <i>t</i>&nbsp;=&nbsp;0 координата ${v(b0, 'м')}.`;
	if (kind === 'source')
		return k < 0
			? `Наклон с минусом — внутреннее сопротивление, ${v(-k, 'Ом')}. При <i>I</i>&nbsp;=&nbsp;0 напряжение равно ЭДС, ${v(b0, 'В')}.`
			: 'У источника тока напряжение с ростом силы тока падает: прямая должна идти вниз.';
	return Math.abs(b0) < 1e-9
		? `Здесь <i>x</i> — удлинение пружины. Наклон — её жёсткость, ${v(k, 'Н/см')} ${sign(k)} ${v(k * 100, 'Н/м')}.`
		: 'По закону Гука прямая проходит через начало координат: нет удлинения <i>x</i> — нет и силы.';
};
