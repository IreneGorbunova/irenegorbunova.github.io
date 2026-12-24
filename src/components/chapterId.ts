/** The address of a chapter: a grade or «Математика в физике», a section, the chapter («uchebnik/8-klass/teplovye-yavleniya/plavlenie»). */
const CHAPTER = /^uchebnik\/(?:\d+-klass|matematika)\/[^/]+\/[^/]+$/;
export const isChapter = (id: string) => CHAPTER.test(id);
