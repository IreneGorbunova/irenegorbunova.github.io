/** TeX → HTML where \x{…} colors the quantity that is being found (at build time and in the browser); colors in VvStyles.astro. */
import katex from 'katex';

const options = { throwOnError: true, strict: 'ignore', trust: (c: { command: string }) => c.command === '\\htmlClass', macros: { '\\x': '\\htmlClass{vv-x}{#1}' } } as const;
export const math = (tex: string): string => katex.renderToString(`\\displaystyle ${tex}`, { ...options, macros: { ...options.macros } });
