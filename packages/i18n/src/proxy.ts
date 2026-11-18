import { isLocale, type Locale } from "./index";

export const LOCALE_HEADER = "x-locale";

export const PATHNAME_HEADER = "x-pathname";

export const getPathnameLocale = (pathname: string): Locale | null => {
	const first = pathname.split("/")[1];

	return isLocale(first) ? first : null;
};

/** "/no/writing" → "/writing", so a route can be compared without its prefix. */
export const stripLocale = (pathname: string): string => {
	const locale = getPathnameLocale(pathname);

	if (!locale) return pathname;

	const rest = pathname.slice(`/${locale}`.length);

	return rest === "" ? "/" : rest;
};
