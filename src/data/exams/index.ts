import { EGE } from './ege.ts';
import { OGE } from './oge.ts';
import type { Exam, ExamId } from './types.ts';

export const EXAMS: Record<ExamId, Exam> = { ege: EGE, oge: OGE };
