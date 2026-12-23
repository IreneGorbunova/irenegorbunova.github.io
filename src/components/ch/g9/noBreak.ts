/** The texts of a task with «α-частица» and «10–15» kept on one line (class `nw` of the frame of the tasks). */
export const noBreak = <T>(texts: T): T => JSON.parse(JSON.stringify(texts).replace(/[αβγ]-[а-яё]+|\d+–\d+/g, '<span class=\\"nw\\">$&</span>'));
