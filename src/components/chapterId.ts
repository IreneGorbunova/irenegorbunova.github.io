/** The address of a chapter: a grade or «Математика в физике», a section, the chapter («uchebnik/8-klass/teplovye-yavleniya/plavlenie»). */
const CHAPTER = /^uchebnik\/(?:\d+-klass|matematika)\/[^/]+\/[^/]+$/;
export const isChapter = (id: string) => CHAPTER.test(id);
/**
 * «Математика в физике» is a reference, not a part of the course (Irina, 24 Dec 2026): its chapters have no cards, no
 * summary, no stars and no constellation, and they are not what «Продолжить чтение» returns to.
 */
export const inCourse = (id: string) => isChapter(id) && !id.startsWith('uchebnik/matematika/');
