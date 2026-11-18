import { defaultLocale } from "@resume/i18n";
import {
	getPathnameLocale,
	LOCALE_HEADER,
	PATHNAME_HEADER,
	stripLocale,
} from "@resume/i18n/proxy";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Every page lives under a locale. A request without one is sent to the
 * default, and the resolved locale rides along in a header so the root layout
 * can set `<html lang>` before the locale segment is even parsed.
 */
export const proxy = (request: NextRequest) => {
	const { pathname } = request.nextUrl;
	const locale = getPathnameLocale(pathname);

	if (!locale) {
		const url = request.nextUrl.clone();

		url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;

		return NextResponse.redirect(url);
	}

	const headers = new Headers(request.headers);

	headers.set(LOCALE_HEADER, locale);
	headers.set(PATHNAME_HEADER, stripLocale(pathname));

	return NextResponse.next({ request: { headers } });
};

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)"],
};
