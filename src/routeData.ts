// Starlight's route data for every page of the textbook: the words in the corner of the header lead to Irina's own page and say so.
// The name of the site in the title of a browser tab stays «Учебник физики» (astro.config.mjs).
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware(({ locals }) => {
	locals.starlightRoute.siteTitle = 'Обо мне';
	locals.starlightRoute.siteTitleHref = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}#obo-mne`;
});
