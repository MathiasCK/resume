import { LOCALES, type Locale } from "@resume/i18n";
import { sendRevalidate } from "@resume/utils";
import { revalidateTag } from "next/cache";
import {
	contentTag,
	LIBRARY_TAG,
	messagesTag,
	PROJECTS_TAG,
	SITE_KEY,
	settingTag,
} from "~/lib/constants";
import { env } from "~/lib/env";

/**
 * Every CMS write funnels through here, and there are two caches to drop, not
 * one: the builder's own `unstable_cache` layers behind the public feed, and
 * the portfolio's cached copy of what that feed returned. Busting only the
 * second would have the site re-fetch and be handed the same stale payload.
 *
 * The outbound call is awaited but never throws: if the portfolio is
 * mid-deploy or no secret is configured, the save still succeeded and the
 * stale page simply lives out its cache.
 *
 * `locales` narrows the message catalogs that get dropped; settings and
 * projects are language-independent and always go.
 */
export const revalidateContent = async (locales: Locale[] = [...LOCALES]) => {
	// The builder's own reads.
	revalidateTag(settingTag(SITE_KEY), "max");
	revalidateTag(PROJECTS_TAG, "max");
	revalidateTag(LIBRARY_TAG, "max");

	for (const locale of locales) revalidateTag(messagesTag(locale), "max");

	// The portfolio's cached copy of the assembled payload. Always every
	// language: settings and projects show up in both.
	const contentTags = LOCALES.map(contentTag);

	for (const tag of contentTags) revalidateTag(tag, "max");

	// Loudly, not silently: without these the CMS looks like it saved and the
	// site never changes, which is indistinguishable from a caching bug. The
	// save itself still succeeded, so this warns rather than throws.
	if (!env.PORTFOLIO_URL || !env.REVALIDATE_SECRET) {
		console.warn(
			"Saved, but the portfolio was not revalidated: " +
				`${!env.PORTFOLIO_URL ? "PORTFOLIO_URL" : "REVALIDATE_SECRET"} is not set. ` +
				"The site will update when its own cache lapses.",
		);

		return;
	}

	await sendRevalidate({
		origin: env.PORTFOLIO_URL,
		secret: env.REVALIDATE_SECRET,
		tags: contentTags,
		onError: (error) =>
			console.error("Could not revalidate the portfolio", { error }),
	});
};
