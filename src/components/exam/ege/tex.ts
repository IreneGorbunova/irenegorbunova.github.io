/** A formula in the texts of this folder without doubled backslashes: f`\dfrac{mg}{2}`. */
import { m } from '../parts';

export const f = (s: TemplateStringsArray): string => m(s.raw[0]);
/** A long formula in several lines: a line ends with the sign the next one begins with. */
export const rows = (...lines: string[]): string => `<span class="exa-rows">${lines.map((l) => `<span>${l}</span>`).join('')}</span>`;
