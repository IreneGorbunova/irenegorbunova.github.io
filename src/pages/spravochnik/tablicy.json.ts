/** The tables and the search entries for the window «Справочные материалы» beside a task: one file, fetched when the window opens for the first time. */
import { windowData } from '../../components/reference/entries.ts';

export const GET = () => new Response(JSON.stringify(windowData()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
