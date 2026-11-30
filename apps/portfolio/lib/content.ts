import { tryCatch } from "@mckio/utils";
import type { Locale } from "@resume/i18n";
import {
	emptySite,
	type PublicContent,
	publicContentSchema,
	type SiteSettings,
} from "@resume/schemas";
import { mergeMessages } from "@resume/utils";
import { cacheTag } from "next/cache";
import { contentTag } from "~/lib/constants";
import { env } from "~/lib/env";
import en from "~/messages/en.json";
import no from "~/messages/no.json";

/**
 * The UI copy that ships with the build — labels, headings, the words around
 * the content. The CMS catalog is merged over this, so a key added in code
 * renders before anyone has translated it, and a key nobody has touched in the
 * CMS still has words.
 *
 * Career data has no equivalent: that comes from the library or not at all.
 */
const BUNDLED_MESSAGES: Record<Locale, Record<string, unknown>> = { en, no };

export type Content = PublicContent & { site: SiteSettings };

/**
 * Everything on the page, for one language, from the CMS in the builder.
 *
 * Cached by tag rather than by time: the builder calls `/api/revalidate` the
 * moment something is saved, so the site is as fresh as the last edit without
 * polling for changes that mostly never come.
 *
 * A failure throws rather than falling back to a copy baked into the build.
 * That is deliberate: a silent fallback is indistinguishable from a working
 * site, which is exactly how a misconfigured origin went unnoticed while the
 * page served month-old content. Better a loud build failure than a page
 * quietly lying about where it got its data.
 */
export const getContent = async (locale: Locale): Promise<Content> => {
	"use cache";
	cacheTag(contentTag(locale));

	const [content, error] = await tryCatch(async () => {
		// Built with `URL` rather than string concatenation: the origin is
		// configuration, and one that arrives with a path or a trailing slash
		// would otherwise produce a 404 that looks exactly like a stale cache.
		const url = new URL(
			`/api/public/content/${locale}`,
			env.NEXT_PUBLIC_BUILDER_URL,
		);

		// `no-store` so Next's own fetch cache can't become a second stale layer
		// inside this one: the `"use cache"` entry above is the cache, and when
		// it re-computes the fetch must actually go to the network.
		const response = await fetch(url, { cache: "no-store" });

		if (!response.ok) {
			throw new Error(`Content responded ${response.status} for ${url}`);
		}

		return publicContentSchema.parse(await response.json());
	});

	if (error) {
		throw new Error(
			`Could not load ${locale} content from ${env.NEXT_PUBLIC_BUILDER_URL}`,
			{ cause: error },
		);
	}

	return {
		...content,
		messages: mergeMessages(BUNDLED_MESSAGES[locale], content.messages),
		// Null means nothing has been saved in the CMS yet — the defaults are
		// empty strings and sensible switches, not someone else's details.
		site: content.site ?? emptySite(),
	};
};
