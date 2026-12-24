/** The two chains of «Туда и обратно» (UndoLab.astro). Every wrong order of the reverse actions is counted out as well. */
export interface Chain {
	button: string;
	/** the formula in TeX */
	formula: string;
	/** the values on the way there: letter (SVG text), unit and value for t */
	there: { letter: string; unit: string; value: (t: number) => number }[];
	/** what is done on the way there, between the values */
	doing: string[];
	/** the reverse actions by their key; `name` at the arrow, `tex` on the button, `say` for screen readers */
	back: Record<string, { name: string; tex: string; say: string; do: (v: number) => number }>;
	/** the unit after the reverse actions done so far; an order without a line here gives no quantity */
	units: Record<string, string>;
	/** the expression that the chosen order gives, and why a wrong one fails */
	gives: Record<string, string>;
	why: string;
}
const [A, V0, G] = [2, 3, 10];
const t0 = 'υ<tspan dy="3" font-size="12">0</tspan>';

export const CHAINS: Chain[] = [
	{
		button: 'скорость разгона',
		formula: '\\upsilon = \\upsilon_0 + a\\x{t}',
		there: [
			{ letter: 't', unit: 'с', value: (t) => t },
			{ letter: 'at', unit: 'м/с', value: (t) => A * t },
			{ letter: 'υ', unit: 'м/с', value: (t) => A * t + V0 },
		],
		doing: ['· a', `+ ${t0}`],
		back: {
			d: { name: ': a', tex: ': a', say: 'разделить на a', do: (v) => v / A },
			s: { name: `− ${t0}`, tex: '- \\upsilon_0', say: 'вычесть начальную скорость', do: (v) => v - V0 },
		},
		units: { '': 'м/с', s: 'м/с', sd: 'с', d: 'с' },
		gives: { sd: '\\dfrac{\\upsilon - \\upsilon_0}{a}', ds: '\\dfrac{\\upsilon}{a} - \\upsilon_0' },
		why: 'На <i>a</i> разделили и то слагаемое, которое на него не умножали. И&nbsp;ещё: из секунд вычли метры в&nbsp;секунду.',
	},
	{
		button: 'высота падения',
		formula: 'h = \\dfrac{g\\x{t}^2}{2}',
		there: [
			{ letter: 't', unit: 'с', value: (t) => t },
			{ letter: 't²', unit: 'с²', value: (t) => t * t },
			{ letter: 'gt²', unit: 'м', value: (t) => G * t * t },
			{ letter: 'h', unit: 'м', value: (t) => (G * t * t) / 2 },
		],
		doing: ['( )²', '· g', ': 2'],
		back: {
			r: { name: '√', tex: '\\sqrt{\\phantom{x}}', say: 'извлечь корень', do: Math.sqrt },
			g: { name: ': g', tex: ': g', say: 'разделить на g', do: (v) => v / G },
			2: { name: '· 2', tex: '\\cdot 2', say: 'умножить на 2', do: (v) => v * 2 },
		},
		units: { '': 'м', 2: 'м', '2g': 'с²', g: 'с²', g2: 'с²', '2gr': 'с', g2r: 'с' },
		gives: {
			'2gr': '\\sqrt{\\dfrac{2h}{g}}',
			g2r: '\\sqrt{\\dfrac{2h}{g}}',
			'2rg': '\\dfrac{\\sqrt{2h}}{g}',
			gr2: '2\\sqrt{\\dfrac{h}{g}}',
			r2g: '\\dfrac{2\\sqrt{h}}{g}',
			rg2: '\\dfrac{2\\sqrt{h}}{g}',
		},
		why: 'В&nbsp;квадрат возводили только <i>t</i>. Корень извлекли раньше, чем <i>t</i>² осталось одно.',
	},
];
export const START = 4;
export const given = { a: A, v0: V0, g: G };
