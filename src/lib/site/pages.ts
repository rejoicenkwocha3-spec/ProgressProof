import type { PageDef } from "./types";
import { MAIN_PAGES } from "./pages-main";
import { SOLUTION_PAGES } from "./pages-solutions";
import { COMPANY_PAGES } from "./pages-company";

export const PAGES: PageDef[] = [...MAIN_PAGES, ...SOLUTION_PAGES, ...COMPANY_PAGES];
export const pageByPath = (p: string) => PAGES.find((x) => x.path === p);
