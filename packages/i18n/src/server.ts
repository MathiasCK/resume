import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale, type Locale } from "./index";

type Messages = Record<string, unknown>;

type CreateRequestConfigOptions = {
	/**
	 * Receives the locale Next resolved from the route segment — use it, or
	 * ignore it and read the locale from somewhere else (a header, a cookie).
	 */
	getLocale: (
		requestLocale: Promise<string | undefined>,
	) => Promise<string | undefined> | string | undefined;
	loadMessages: (locale: Locale) => Promise<Messages> | Messages;
};

/** Narrows whatever the request carried to a known locale before loading its catalog. */
export const createRequestConfig = ({
	getLocale,
	loadMessages,
}: CreateRequestConfigOptions) =>
	getRequestConfig(async ({ requestLocale }) => {
		const raw = await getLocale(requestLocale);
		const locale: Locale = isLocale(raw) ? raw : defaultLocale;
		const messages = await loadMessages(locale);

		return { locale, messages };
	});
