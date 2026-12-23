/**
 * Vector arrows over letters in the SVG pictures of «Тяготение и вес» and «Упругость и трение» (Irina, 23 and 28 Nov 2026: a vector's letter
 * carries an arrow in figure labels too). A <text data-vec="i"> gets a short arrow over its character number i (0 by
 * default; «mg» uses 1, the arrow over g), drawn as a path with the class `vec-arrow vc-<data-vc>` (the component colors
 * it, so a theme switch recolors it); measured in the browser, so it sits right in every font. Call once per root.
 */
export const drawVecArrows = (root: Element) => {
	for (const t of root.querySelectorAll<SVGTextElement>('text[data-vec]')) {
		if (t.nextElementSibling?.classList.contains('vec-arrow')) continue;
		const i = Number(t.dataset.vec || 0);
		let box: DOMRect;
		try {
			box = t.getExtentOfChar(i);
		} catch {
			continue;
		}
		if (!box.width) continue;
		const x0 = box.x + 0.5;
		const x1 = box.x + box.width + 0.5;
		const y = box.y + box.height * 0.16;
		const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		p.setAttribute('class', `vec-arrow vc-${t.dataset.vc ?? 'ink'}`);
		p.setAttribute('d', `M${x0.toFixed(1)} ${y.toFixed(1)} H${x1.toFixed(1)} M${(x1 - 2.6).toFixed(1)} ${(y - 2).toFixed(1)} L${x1.toFixed(1)} ${y.toFixed(1)} L${(x1 - 2.6).toFixed(1)} ${(y + 2).toFixed(1)}`);
		t.after(p);
	}
};
