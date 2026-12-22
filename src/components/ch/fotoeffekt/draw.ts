/**
 * Drawing helpers of «Фотоэффект» that other chapters use too.
 */

/**
 * A photon drawn as a short wave packet: centre (x, y), direction `ang` (rad, 0 = to the right, y down),
 * length `len`, wavelength `wl` and amplitude `amp` in SVG units. The envelope is cos², so the ends are flat.
 */
export const packet = (x: number, y: number, ang: number, len: number, wl: number, amp: number) => {
	const c = Math.cos(ang);
	const s = Math.sin(ang);
	const n = Math.max(16, Math.round(len / 1.2));
	let d = '';
	for (let i = 0; i <= n; i++) {
		const u = -len / 2 + (len * i) / n;
		const env = Math.cos((Math.PI * u) / len) ** 2;
		const w = amp * env * Math.sin((2 * Math.PI * u) / wl);
		d += `${i ? 'L' : 'M'}${(x + u * c - w * s).toFixed(1)} ${(y + u * s + w * c).toFixed(1)}`;
	}
	return d;
};
