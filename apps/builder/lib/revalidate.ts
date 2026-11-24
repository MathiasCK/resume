import { LOCALES, type Locale } from "@resume/i18n";
import { tryCatch } from "@resume/utils";
import { revalidateTag } from "next/cache";
import { ofetch } from "ofetch";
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
 * Drops this app's own caches behind the public feed, then hands the rest to
 * [`@resume/worker`](../../worker): this app says what changed, the worker
 * knows who cares and keeps retrying until they have heard it.
 */
export const revalidateContent = async (locales: Locale[] = [...LOCALES]) => {
	revalidateTag(settingTag(SITE_KEY), "max");
	revalidateTag(PROJECTS_TAG, "max");
	revalidateTag(LIBRARY_TAG, "max");

	for (const locale of locales) revalidateTag(messagesTag(locale), "max");

	const tags = LOCALES.map(contentTag);

	if (!env.REVALIDATE_WORKER_URL || !env.REVALIDATE_WORKER_SECRET) {
		console.warn(
			"Saved, but nothing was revalidated: " +
				`${env.REVALIDATE_WORKER_URL ? "REVALIDATE_WORKER_SECRET" : "REVALIDATE_WORKER_URL"} is not set.`,
		);

		return;
	}

	const [, error] = await tryCatch(
		ofetch(new URL("/revalidate", env.REVALIDATE_WORKER_URL).toString(), {
			method: "POST",
			body: { tags },
			headers: { Authorization: `Bearer ${env.REVALIDATE_WORKER_SECRET}` },
		}),
	);

	if (error) {
		console.error("Could not reach the revalidation worker", { tags, error });
	}
};
