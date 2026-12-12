/**
 * The fields at the probe point of FieldLinesLab, in SI units, for the real values the panel heads name. Coordinates
 * are the panel's pixels (W × H, y down); each case has its own scale (PXM, px per метр), drawn as a «1 см» bar.
 * Every function returns [Fx, Fy] on the screen (y down) for dir = +1; dir = −1 reverses it.
 *   0 wire   I = 10 А, 10 px per см: B = μ₀I/(2πr) = 2·10⁻⁷·I/r, counterclockwise round a current toward us.
 *   0 point  q = 1 нКл, 10 px per см: E = kq/r², k = 9·10⁹ Н·м²/Кл².
 *   1 coil   the coil of field.ts (20 turns, 10 см long, radius 2,2 см), I = 5 А, 11 px per см: field.ts coilField
 *            (μT for 1 А) × 5; at the center 1,15 мТл.
 *   2 magnet a bar magnet of the same size, replaced by the equivalent coil (the same lines): its field is the coil's
 *            scaled so that B = 0,10 Тл at its center (a school bar magnet; about 0,05 Тл at the middle of a pole face).
 *   1, 2 dipole  +1 нКл and −1 нКл 10 см apart (124 px: 12,4 px per см): the sum of two Coulomb fields.
 *   3 long   the long coil of fl-geom.ts (24 turns, 16 см, radius 3 см), I = 2 А, 13 px per см: the sum of its turns
 *            (field.ts loopField, μT for 1 А) × 2; about 0,3 мТл inside.
 *   3 plates two plates 2 см apart (80 px: 40 px per см) at U = 1 кВ: the model field of fl-geom.ts (rows of line
 *            charges) scaled so that E = U/d = 50 кВ/м at the center.
 */
import { coilField, loopField } from '../magnitnoe-pole-toka/field';
import { DIP, H, LC, PL, SB, W, lcTurns } from './fl-geom';

const CX = W / 2;
const CY = H / 2;
const K = 9e9;
export const PXM = { wire: 1000, point: 1000, coil: SB * 100, dipole: (2 * DIP.d) / 0.1, long: LC.s * 100, plates: (PL.x2 - PL.x1) / 0.02 };
type F = [number, number];

export const bWire = (x: number, y: number): F => {
	const dx = (x - CX) / PXM.wire;
	const dy = (y - CY) / PXM.wire;
	const r2 = dx * dx + dy * dy;
	const k = (2e-7 * 10) / r2;
	return [k * dy, -k * dx];
};
export const eCharge = (x: number, y: number): F => {
	const dx = (x - CX) / PXM.point;
	const dy = (y - CY) / PXM.point;
	const r2 = dx * dx + dy * dy;
	const k = (K * 1e-9) / (r2 * Math.sqrt(r2));
	return [k * dx, k * dy];
};
const coilT = (x: number, y: number): F => {
	const [bx, by] = coilField((x - CX) / SB, -(y - CY) / SB); // μT for 1 А, maths axes
	return [bx * 1e-6, -by * 1e-6];
};
export const bCoil = (x: number, y: number): F => coilT(x, y).map((v) => v * 5) as F;
const MAG = 0.1 / coilField(0, 0)[0] / 1e-6; // the equivalent current of the magnet, А
export const bMagnet = (x: number, y: number): F => coilT(x, y).map((v) => v * MAG) as F;
export const eDipole = (x: number, y: number): F => {
	let ex = 0;
	let ey = 0;
	for (const [qx, q] of [[CX - DIP.d, 1e-9], [CX + DIP.d, -1e-9]]) {
		const dx = (x - qx) / PXM.dipole;
		const dy = (y - CY) / PXM.dipole;
		const r2 = dx * dx + dy * dy;
		const k = (K * q) / (r2 * Math.sqrt(r2));
		ex += k * dx;
		ey += k * dy;
	}
	return [ex, ey];
};
export const bLong = (x: number, y: number): F => {
	let bx = 0;
	let by = 0;
	for (const x0 of lcTurns()) {
		const [fx, fy] = loopField(LC.a, x0, (x - CX) / LC.s, -(y - CY) / LC.s);
		bx += fx;
		by += fy;
	}
	return [bx * 2e-6, -by * 2e-6];
};
const plateModel = (x: number, y: number): F => {
	let ex = 0;
	let ey = 0;
	for (let i = 0; i < PL.n; i++) {
		const py = PL.y0 + ((PL.y1 - PL.y0) * i) / (PL.n - 1);
		for (const [px, q] of [[PL.x1, 1], [PL.x2, -1]]) {
			const dx = x - px;
			const dy = y - py;
			const r2 = dx * dx + dy * dy + 0.5;
			ex += (q * dx) / r2;
			ey += (q * dy) / r2;
		}
	}
	return [ex, ey];
};
const PLK = 50e3 / plateModel(CX, CY)[0];
export const ePlates = (x: number, y: number): F => plateModel(x, y).map((v) => v * PLK) as F;

/** Where the probe may not stand (inside a wire, a charge, a plate or the windings), per case. */
export const blocked = (c: number, x: number, y: number): boolean => {
	const near = (ax: number, ay: number, r: number) => Math.hypot(x - ax, y - ay) < r;
	if (x < 6 || x > W - 6 || y < 6 || y > H - 6) return true;
	if (c === 0) return near(CX, CY, 14);
	if (c === 1 || c === 2) return near(CX - DIP.d, CY, 14) || near(CX + DIP.d, CY, 14);
	{
		const inPlate = (px: number) => Math.abs(x - px) < 8 && y > PL.y0 - 6 && y < PL.y1 + 6;
		const inTurns = Math.abs(x - CX) < (LC.len / 2) * LC.s + 6 && Math.abs(Math.abs(y - CY) - LC.a * LC.s) < 7;
		return inPlate(PL.x1) || inPlate(PL.x2) || inTurns;
	}
	return false;
};
