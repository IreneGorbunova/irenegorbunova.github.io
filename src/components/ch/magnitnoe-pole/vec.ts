/**
 * HTML of a vector letter for scripts of «Магнитное поле» (styles in VecStyles.astro): vh('B') → B with an arrow,
 * vh('B', '⊥') → the same with a subscript after the arrow.
 */
export const vh = (sym: string, sub = ''): string =>
	`<span class="mpv${/^[a-zα-ω]$/.test(sym) ? ' mpv--lc' : ''}"><i>${sym}</i></span>${sub ? `<sub>${sub}</sub>` : ''}`;
