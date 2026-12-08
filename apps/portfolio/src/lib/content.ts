import { BUILDER_URL } from "astro:env/server";
import { tryCatch } from "@mckio/utils";
import type { Locale } from "@resume/i18n";
import {
	emptySite,
	type PublicContent,
	publicContentSchema,
	type SiteSettings,
} from "@resume/schemas";
import { mergeMessages } from "@resume/utils";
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

type Entry = { content: Content; fetchedAt: number };

/**
 * The backstop, not the mechanism. Freshness comes from `/api/revalidate`;
 * this only decides how long a *missed* call can go unnoticed.
 */
const MAX_AGE_MS = 60 * 60 * 1000;

const cache = new Map<Locale, Entry>();

/** One fetch per language in flight, however many requests arrive at once. */
const inflight = new Map<Locale, Promise<Content>>();

const fetchContent = async (locale: Locale): Promise<Content> => {
	// Built with `URL` rather than string concatenation: the origin is
	// configuration, and one that arrives with a path or a trailing slash would
	// otherwise produce a 404 that looks exactly like a stale cache.
	const url = new URL(`/api/public/content/${locale}`, BUILDER_URL);
	const response = await fetch(url, { cache: "no-store" });

	if (!response.ok) {
		throw new Error(`Content responded ${response.status} for ${url}`);
	}

	const content = publicContentSchema.parse(await response.json());

	return {
		...content,
		messages: mergeMessages(BUNDLED_MESSAGES[locale], content.messages),
		// Null means nothing has been saved in the CMS yet — the defaults are
		// empty strings and sensible switches, not someone else's details.
		site: content.site ?? emptySite(),
	};
};

const load = async (locale: Locale): Promise<Content> => {
	const [content, error] = await tryCatch(() => fetchContent(locale));

	if (error) {
		const stale = cache.get(locale);

		// Serving the last known good payload is the one fallback allowed, and
		// only because it is something this process actually fetched. There is
		// still no copy of the career data in the repo to fall back to: a silent
		// fallback is indistinguishable from a working site, which is exactly how
		// a misconfigured origin went unnoticed while the page served month-old
		// content. With nothing cached the request fails loudly instead.
		if (!stale) {
			throw new Error(`Could not load ${locale} content from ${BUILDER_URL}`, {
				cause: error,
			});
		}

		console.error(`Serving stale ${locale} content`, error);

		return stale.content;
	}

	cache.set(locale, { content, fetchedAt: Date.now() });

	return content;
};

/**
 * Everything on the page, for one language, from the CMS in the builder.
 *
 * Held in memory rather than re-fetched per request, and dropped by tag rather
 * than by time: the builder calls `/api/revalidate` the moment something is
 * saved, so the site is as fresh as the last edit without polling for changes
 * that mostly never come.
 */
export const getContent = async (locale: Locale): Promise<Content> => {
	const entry = cache.get(locale);

	if (entry && Date.now() - entry.fetchedAt < MAX_AGE_MS) return entry.content;

	const pending =
		inflight.get(locale) ?? load(locale).finally(() => inflight.delete(locale));

	inflight.set(locale, pending);

	return pending;
};

/** What `/api/revalidate` calls: the next request re-fetches this language. */
export const dropContent = (locale: Locale) => {
	cache.delete(locale);
	inflight.delete(locale);
};
