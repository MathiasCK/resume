import type { Locale } from "@resume/i18n";
import {
	type PublicContent,
	publicContentSchema,
	type SiteSettings,
} from "@resume/schemas";
import { mergeMessages, tryCatch } from "@resume/utils";
import { cacheTag } from "next/cache";
import { fallbackFor } from "~/data/fallback";
import { contentTag } from "~/lib/constants";
import { env } from "~/lib/env";

export type Content = PublicContent & { site: SiteSettings };

/**
 * Everything on the page, for one language, from the CMS in the builder.
 *
 * Cached by tag rather than by time: the builder calls `/api/revalidate` the
 * moment something is saved, so the site is as fresh as the last edit without
 * polling for changes that mostly never come.
 *
 * A failure here is never an error page. The copy and CV that shipped with the
 * build stand in, so the portfolio renders correctly even if the builder is
 * mid-deploy, the database is asleep, or this is a preview with no CMS behind
 * it at all. That also means the first build of a new environment works before
 * anything has been seeded.
 */
export const getContent = async (locale: Locale): Promise<Content> => {
	"use cache";
	cacheTag(contentTag(locale));

	const fallback = fallbackFor(locale);

	const [content, error] = await tryCatch(async () => {
		// Built with `URL` rather than string concatenation: the origin is
		// configuration, and one that arrives with a path or a trailing slash
		// would otherwise produce a 404 that looks exactly like a stale cache.
		const url = new URL(
			`/api/public/content/${locale}`,
			env.NEXT_PUBLIC_BUILDER_URL,
		);

		const response = await fetch(url);

		if (!response.ok) {
			throw new Error(`Content responded ${response.status} for ${url}`);
		}

		return publicContentSchema.parse(await response.json());
	});

	if (error) {
		console.warn("Falling back to the bundled content", { locale, error });

		return fallback;
	}

	const site = content.site ?? fallback.site;

	// An empty library means nothing has been entered yet, not that the career
	// is empty — so each list falls back to what shipped with the build rather
	// than rendering a blank section.
	return {
		...content,
		// The CMS catalog is an override, not a replacement: a key nobody has
		// translated yet still renders the words that shipped with the build.
		messages: mergeMessages(fallback.messages, content.messages),
		experience: content.experience.length
			? content.experience
			: fallback.experience,
		education: content.education.length
			? content.education
			: fallback.education,
		skills: content.skills.length ? content.skills : fallback.skills,
		languages: content.languages.length
			? content.languages
			: fallback.languages,
		hobbies: content.hobbies.length ? content.hobbies : fallback.hobbies,
		links: content.links.length ? content.links : fallback.links,
		cvUrl: content.cvUrl ?? fallback.cvUrl,
		site: {
			...site,
			profile: site.profile.firstName ? site.profile : fallback.site.profile,
		},
	};
};
