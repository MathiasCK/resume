import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Cookie-level gate only — it keeps signed-out visitors off the app shell.
 * Real authorisation happens per procedure (`requireUser`) and per route
 * handler, since a cookie's presence proves nothing about its validity.
 */
export const proxy = (request: NextRequest) => {
	const { pathname } = request.nextUrl;
	const hasSession = Boolean(getSessionCookie(request));
	const isSignIn = pathname === "/sign-in";

	if (!hasSession && !isSignIn) {
		const url = request.nextUrl.clone();
		url.pathname = "/sign-in";

		return NextResponse.redirect(url);
	}

	if (hasSession && isSignIn) {
		const url = request.nextUrl.clone();
		url.pathname = "/";

		return NextResponse.redirect(url);
	}

	return NextResponse.next();
};

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|fonts|favicon.ico|.*\\.).*)"],
};
