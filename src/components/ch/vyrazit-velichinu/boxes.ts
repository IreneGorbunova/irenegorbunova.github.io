/** The two loads of «Равенство — это весы» (BalanceLab.astro): boxes of an unknown mass m and weights of 1 kg. */
export interface Pan {
	boxes: number;
	weights: number;
}
export type Pans = [left: Pan, right: Pan];
export interface Load {
	button: string;
	mass: number;
	pans: Pans;
	/** the last step: what is left on each pan */
	part: string;
}
export const LOADS: Load[] = [
	{ button: '3 коробки и 2 кг', mass: 2, pans: [{ boxes: 3, weights: 2 }, { boxes: 0, weights: 8 }], part: 'треть' },
	{ button: 'коробки слева и справа', mass: 3, pans: [{ boxes: 3, weights: 1 }, { boxes: 1, weights: 7 }], part: 'половину' },
];
export type Act = 'weight' | 'box' | 'part';

export const heavier = ([l, r]: Pans, mass: number) => r.boxes * mass + r.weights - (l.boxes * mass + l.weights);

/** The pans after the action, or why it cannot be done. */
export const act = ([l, r]: Pans, what: Act, both: boolean): Pans | string => {
	const less = (p: Pan): Pan => (what === 'weight' ? { ...p, weights: p.weights - 1 } : { ...p, boxes: p.boxes - 1 });
	if (what === 'part') {
		if (!both) return 'Долю груза оставляют на обеих чашах сразу. Выберите «с обеих чаш».';
		if (l.boxes < 2) return 'Слева уже одна коробка, делить больше нечего.';
		if (l.weights || r.boxes) return 'Сначала пусть на одной чаше останутся только коробки, а&nbsp;на другой — только гири.';
		return [{ boxes: 1, weights: 0 }, { boxes: 0, weights: r.weights / l.boxes }];
	}
	const [name, noun] = what === 'weight' ? (['weights', 'гирь'] as const) : (['boxes', 'коробок'] as const);
	if (!l[name]) return `На левой чаше ${noun} нет. Попробуйте другое действие.`;
	if (both && !r[name]) return `На правой чаше ${noun} нет, снять поровну не получится.`;
	return [less(l), both ? less(r) : r];
};
const sum = ({ boxes, weights }: Pan) => [boxes && `${boxes > 1 ? boxes : ''}\\x{m}`, weights && String(weights)].filter(Boolean).join(' + ') || '0';
export const equality = (pans: Pans, mass: number) => `${sum(pans[0])} ${['=', '<', '>'][(Math.sign(heavier(pans, mass)) + 3) % 3]} ${sum(pans[1])}`;
