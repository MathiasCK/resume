import type { Locale } from "@resume/i18n";
import { createRequestConfig } from "@resume/i18n/server";
import { getContent } from "~/lib/content";

/**
 * The catalog comes from the CMS, already merged over the copy that shipped
 * with the build. The locale still comes from the route segment rather than a
 * header, so both languages stay prerenderable.
 */
export default createRequestConfig({
	getLocale: (requestLocale) => requestLocale,
	loadMessages: async (locale: Locale) => (await getContent(locale)).messages,
});
