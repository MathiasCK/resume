import type { Locale } from "@resume/i18n";
import { type AbstractIntlMessages, createTranslator } from "use-intl/core";
import { getContent } from "~/lib/content";

/**
 * The same `t` next-intl handed out, from the framework-agnostic half of the
 * same library. The catalog is the merged one off the content payload, so a
 * section reads its words exactly where it reads its data.
 */
export const getTranslations = async (locale: Locale, namespace: string) => {
	const { messages } = await getContent(locale);

	return createTranslator({
		locale,
		// The CMS catalog is `Record<string, unknown>` coming out of zod; this is
		// the one place it is declared to be a message tree.
		messages: messages as AbstractIntlMessages,
		namespace,
	});
};
