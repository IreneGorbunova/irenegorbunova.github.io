/**
 * Vector labels in the SVG pictures of «Магнитное поле»: the shared vlabSvg (elektrostatika/vlab.ts) puts the arrow at
 * the height of a capital letter, so over a small letter (υ, n) it floats well above it (Irina, 12 Dec 2026, item 7:
 * «сломанные стрелочки над буквами»). Here the arrow of a small letter is lowered by 0,24 of the font size.
 */
import { vlabSvg } from '../elektrostatika/vlab';

export const vlab = (sym: string, sub = '', cls = '', fs = 14, tail = ''): string => {
	const m = vlabSvg(sym, sub, cls, fs, tail);
	return /^[a-zα-ω]$/.test(sym) ? m.replace(/<path class="vl__(halo|arr)"/g, `<path transform="translate(0 ${(0.24 * fs).toFixed(1)})" class="vl__$1"`) : m;
};
