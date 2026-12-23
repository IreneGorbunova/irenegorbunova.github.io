/**
 * What run.ts needs of an answer that is given by hand in the picture or on cards: the arrow (arrow.ts), numbered or marked
 * things (items.ts), a turned hand (turn.ts). `says` are the short texts beside «Проверить», by the names of their
 * places in Itask.astro ([data-set="…"]).
 */
import type { Given, Rule } from './spec';

export interface Tool {
	given: () => Given;
	says: () => Record<string, string>;
	/** Clears the choice and gets ready for a question; with null the tool cannot be touched or reached with Tab. */
	reset: (rule: Rule | null) => void;
	/** Shows the right answer and locks the tool. */
	finish: (rule: Rule) => void;
	onChange: (f: () => void) => void;
	/** Takes the choice back, for a tool that hides the rest once something is chosen: «выбрать заново», and by itself after a wrong point. */
	clear?: () => void;
}

/** A tap, Enter or Space on a part of the drawing or on a card. */
export const onPress = (e: Element, f: () => void) => {
	e.addEventListener('click', f);
	if (e instanceof SVGElement)
		e.addEventListener('keydown', (k) => {
			const { key } = k as KeyboardEvent;
			if (key !== 'Enter' && key !== ' ') return;
			k.preventDefault();
			f();
		});
};
