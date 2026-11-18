import type { Locale } from "@resume/i18n";
import { createRequestConfig } from "@resume/i18n/server";

/**
 * Catalogs are plain JSON here — there is no editor behind them, and the copy
 * ships with the site. The locale comes from the route segment rather than a
 * header, so each language can still be prerendered.
 */
export default createRequestConfig({
	getLocale: (requestLocale) => requestLocale,
	loadMessages: async (locale: Locale) =>
		(await import(`../messages/${locale}.json`)).default,
});
