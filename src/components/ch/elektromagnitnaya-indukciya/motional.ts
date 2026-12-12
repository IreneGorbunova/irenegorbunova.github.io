/**
 * Client helpers shared by MotionalChargesPicture and MotionalCircuitPicture (and VortexPicture, LenzRings): field
 * marks, arrows with their own color class, charges drawn as a small circle with «+» or «−». Classes are styled by
 * the component that uses them (prefix emi-).
 */
import { el, f1, arrow } from '../impuls-reaktivnoe-dvizhenie/ird';

/** Gray crosses (lines of B going away from us) on a grid inside the box, every `step` px. */
export const crosses = (g: Element, x0: number, y0: number, x1: number, y1: number, step: number, r = 4.5) => {
	for (let y = y0; y <= y1 + 0.1; y += step)
		for (let x = x0; x <= x1 + 0.1; x += step)
			g.append(el('path', { class: 'emi-x', d: `M${f1(x - r)} ${f1(y - r)}L${f1(x + r)} ${f1(y + r)}M${f1(x + r)} ${f1(y - r)}L${f1(x - r)} ${f1(y + r)}` }));
};

/** A gray dot in a circle (a line of B coming toward us). */
export const dotMark = (g: Element, x: number, y: number, r = 5) => {
	const m = el('g', { class: 'emi-dot' });
	m.append(el('circle', { cx: f1(x), cy: f1(y), r, class: 'emi-dot__o' }), el('circle', { cx: f1(x), cy: f1(y), r: 1.6, class: 'emi-dot__c' }));
	g.append(m);
	return m;
};

/** An arrow of the color class `cls` (emi-a--v, emi-a--f, emi-a--e, emi-a--i, emi-a--bi, emi-a--b); returns a setter. */
export const newArrow = (g: Element, cls: string, hl = 9, hw = 5) => {
	const s = el('path', { class: `emi-a ${cls}` });
	const h = el('path', { class: `emi-h ${cls}` });
	g.append(s, h);
	return (x1: number, y1: number, x2: number, y2: number) => arrow(s, h, x1, y1, x2, y2, hl, hw);
};

/** A charge: a small circle with «+» (ion, red rim) or «−» (electron, blue). Returns the group; move it by transform. */
export const charge = (g: Element, plus: boolean, r = 7) => {
	const c = el('g', { class: plus ? 'emi-q emi-q--p' : 'emi-q emi-q--n' });
	c.append(el('circle', { r, class: 'emi-q__o' }));
	const k = r * 0.55;
	c.append(el('path', { class: 'emi-q__s', d: plus ? `M${f1(-k)} 0H${f1(k)}M0 ${f1(-k)}V${f1(k)}` : `M${f1(-k)} 0H${f1(k)}` }));
	g.append(c);
	return c;
};
export const moveTo = (e: Element, x: number, y: number) => e.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
/** A bold «+» or «−» sign drawn as strokes (class emi-sg emi-sg--p / emi-sg--n), centered at (x, y). */
export const sign = (g: Element, x: number, y: number, plus: boolean, r = 7) =>
	g.append(el('path', { class: `emi-sg ${plus ? 'emi-sg--p' : 'emi-sg--n'}`, d: plus ? `M${f1(x - r)} ${f1(y)}H${f1(x + r)}M${f1(x)} ${f1(y - r)}V${f1(y + r)}` : `M${f1(x - r)} ${f1(y)}H${f1(x + r)}` }));
