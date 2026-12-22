/**
 * Tracks of charged particles in a cloud chamber with a magnetic field and a lead plate (TrackTask). Pure functions, no DOM.
 *
 * Radius of the circle: r = p/(eB) = pc/(e·c·B) = pc[МэВ]/(299,792·B[Тл]) м for a particle with the charge ±e; the momentum comes from the
 * kinetic energy (particles.ts, pcOf). Force F⃗ = q[υ⃗×B⃗]: x to the right, y up, z to the viewer; υ⃗ along ±y and B⃗ along ±z give F_x = q·υ_y·B_z.
 * The plate slows the particle down, the radius behind it is smaller. The loss of energy in the gas is left out.
 * Case 1 has the numbers of C. Anderson's photograph (Phys. Rev. 43, 491, 1933: 63 and 23 МэВ, B = 1,5 Тл, 6 мм of lead).
 */
import { MC2, pcOf } from './particles';

export const FIELD = 1.5; // Тл
export const PHOTO = 16; // см, the side of the photograph
export const PLATE = 0.6; // см, the thickness of the lead
const MAX_TURN = (100 * Math.PI) / 180;

export type Way = 'up' | 'down';
export type Sign = '+' | '−';
export type Kind = 'electron' | 'positron' | 'proton';
export interface Case {
	field: 'in' | 'out'; // from the viewer ⊗, to the viewer ⊙
	way: Way;
	kind: Kind;
	before: number; // kinetic energy, МэВ
	after: number; // 0: the particle stops in the plate
}
export const CASES: Case[] = [
	{ field: 'in', way: 'up', kind: 'positron', before: 63, after: 23 },
	{ field: 'in', way: 'down', kind: 'electron', before: 50, after: 20 },
	{ field: 'out', way: 'up', kind: 'electron', before: 45, after: 18 },
	{ field: 'in', way: 'down', kind: 'positron', before: 70, after: 30 },
	{ field: 'out', way: 'up', kind: 'proton', before: 5, after: 0 },
];

export const signOf = (k: Kind): Sign => (k === 'electron' ? '−' : '+');
const restOf = (k: Kind) => (k === 'proton' ? MC2.p : MC2.e);
/** Radius of the track, см. */
export const radius = (k: Kind, Ek: number, B = FIELD) => (100 * pcOf(Ek, restOf(k))) / (299.792458 * B);
/** To which side the force acts at the plate: −1 left, 1 right. */
export const bend = (c: Case): 1 | -1 => ((signOf(c.kind) === '+' ? 1 : -1) * (c.way === 'up' ? 1 : -1) * (c.field === 'out' ? 1 : -1)) as 1 | -1;

export interface Arc {
	r: number; // см
	/** 1: above the plate, −1: below it. */
	half: 1 | -1;
	/** The point after the turn a (rad) counted from the middle of the plate: см from the center of the photograph, y up. */
	at: (a: number) => { x: number; y: number };
	from: number; // the turn at the surface of the plate
	to: number; // the turn at the edge of the photograph, at most 100°
}
/** The parts of the track before and after the plate; both circles have their centers on the middle line of the plate. */
export const arcs = (c: Case): { before: Arc; after: Arc | null } => {
	const s = bend(c);
	const arc = (Ek: number, half: 1 | -1): Arc => {
		const r = radius(c.kind, Ek);
		const at = (a: number) => ({ x: s * r * (1 - Math.cos(a)), y: half * r * Math.sin(a) });
		const L = PHOTO / 2;
		const top = r > L ? Math.asin(L / r) : MAX_TURN;
		const wall = r > L / 2 ? Math.acos(1 - Math.min(2, L / r)) : MAX_TURN;
		return { r, half, at, from: Math.asin(PLATE / 2 / r), to: Math.min(top, wall, MAX_TURN) };
	};
	const first = c.way === 'up' ? -1 : 1;
	return { before: arc(c.before, first), after: c.after ? arc(c.after, -first as 1 | -1) : null };
};

export interface Answer {
	way?: Way;
	sign?: Sign;
	kind?: Kind;
}
/** Which of the three answers are right. */
export const judge = (c: Case, a: Answer) => ({ way: a.way === c.way, sign: a.sign === signOf(c.kind), kind: a.kind === c.kind });
