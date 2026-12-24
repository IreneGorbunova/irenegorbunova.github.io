/** The size and the motion of Balance.astro. */
export const ARM = 82; // half the beam, px
export const RISE = 44; // a pan above the end of the beam, px
const MOST = 9; // degrees

/** the angle of the beam for a difference of the loads (right minus left, in kilograms) */
export const angleOf = (difference: number) => Math.max(-MOST, Math.min(MOST, 3.5 * difference));

/** The beam at `angle` degrees, the right end down when positive. */
export const tilt = (root: Element, angle: number) => {
	const down = ARM * Math.sin((angle * Math.PI) / 180);
	root.querySelector('[data-beam]')!.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
	root.querySelector('[data-pan="left"]')!.setAttribute('transform', `translate(${-ARM} ${(-RISE - down).toFixed(2)})`);
	root.querySelector('[data-pan="right"]')!.setAttribute('transform', `translate(${ARM} ${(-RISE + down).toFixed(2)})`);
};
