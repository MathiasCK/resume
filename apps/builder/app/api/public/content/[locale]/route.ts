import { isLocale, type Locale } from "@resume/i18n";
import {
	type PublicContent,
	parseContent,
	publishedCvId,
	type ResumeContent,
	resolveProject,
} from "@resume/schemas";
import { nestMessages, tryCatch } from "@resume/utils";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { readLiveProjects } from "~/data/routes/projects.router";
import { readStoredSite } from "~/data/routes/site.router";
import { contentTag, MESSAGES_KEY, messagesTag } from "~/lib/constants";
import { db } from "~/lib/db";
import { document, message } from "~/lib/db/schema";
import { baseUrl } from "~/lib/env";

const readCatalog = (locale: Locale) =>
	unstable_cache(
		async () => {
			const rows = await db
				.select({ key: message.key, value: message.value })
				.from(message)
				.where(eq(message.locale, locale));

			return nestMessages(
				Object.fromEntries(rows.map(({ key, value }) => [key, value])),
			);
		},
		[MESSAGES_KEY, locale],
		{ tags: [messagesTag(locale)] },
	)();

const readPublishedResume = async (id: string | null) => {
	if (!id) return null;

	const [row] = await db.select().from(document).where(eq(document.id, id));

	if (!row || row.kind !== "resume") return null;

	return parseContent("resume", row.content) as ResumeContent;
};

/**
 * Everything the portfolio renders, for one language, in one request: the
 * published CV, the message catalog, the site settings and the live projects.
 *
 * One endpoint rather than four because the site needs all of it to render a
 * page — four round trips would just be four chances for a partial render. No
 * session check: this is the public face of the CMS, and nothing here isn't
 * already on the page it feeds. The reference list on a CV is the one thing
 * that would be, and the resume schema keeps it behind `referencesOnRequest`.
 */
export const GET = async (
	_request: Request,
	{ params }: RouteContext<"/api/public/content/[locale]">,
) => {
	const { locale } = await params;

	if (!isLocale(locale)) return new Response("Unknown locale", { status: 404 });

	const [payload, error] = await tryCatch(async () => {
		const site = await readStoredSite();
		const cvId = site ? publishedCvId(site, locale) : null;

		const [messages, projects, resume] = await Promise.all([
			readCatalog(locale),
			readLiveProjects(),
			readPublishedResume(cvId),
		]);

		return {
			locale,
			resume,
			messages,
			site,
			projects: projects.map(({ id, content }) =>
				resolveProject(id, content, locale),
			),
			cvUrl: resume && cvId ? `${baseUrl}/api/public/cv/${cvId}` : null,
		} satisfies PublicContent;
	});

	if (error) {
		console.error("Could not assemble the public content", { locale, error });

		return new Response("Could not assemble the content", { status: 500 });
	}

	return Response.json(payload, {
		headers: {
			// The portfolio holds the real cache and is told when to drop it; this
			// is a short backstop for anything else that asks.
			"Cache-Control": "public, max-age=0, s-maxage=60",
			"Cache-Tag": contentTag(locale),
		},
	});
};
