import { REVALIDATE_SECRET } from "astro:env/server";
import { createRevalidateHandler } from "@resume/utils";
import type { APIRoute } from "astro";
import { localeFromTag } from "~/lib/constants";
import { dropContent } from "~/lib/content";

/**
 * The builder calls this after every CMS save — through
 * [`@resume/worker`](../../../../worker), which retries until it lands — and
 * that is what makes an edit live here without a redeploy.
 *
 * Astro has no tag cache of its own, so the handler is the same shared
 * protocol over a different store: the tag names a language, and dropping it
 * from the map in `lib/content.ts` is what "revalidate" means here. A path
 * carries no separate cache — pages are rendered per request from that map —
 * so one is logged and otherwise ignored.
 *
 * Without a secret configured there is nothing to authenticate against, so the
 * route refuses everything rather than trusting an empty string.
 */
const handler = REVALIDATE_SECRET
	? createRevalidateHandler({
			secret: REVALIDATE_SECRET,
			revalidateTag: (tag) => {
				const locale = localeFromTag(tag);

				if (locale) dropContent(locale);
			},
			revalidatePath: () => {},
			log: ({ tags, paths }) =>
				console.log("Revalidated", [...tags, ...paths].join(", ")),
		})
	: null;

export const GET: APIRoute = ({ request }) =>
	handler?.GET(request) ??
	new Response("Revalidation is not configured", { status: 503 });
