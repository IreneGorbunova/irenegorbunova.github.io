/** «ОГЭ», «ЕГЭ» in a heading: their capitals cannot be read in the script font, so they stand in the font of the text (.ig-abbr in styles/textbook.css). HTML. */
export const abbr = (title: string): string => title.replace(/[ОЕ]ГЭ/g, '<span class="ig-abbr">$&</span>');
