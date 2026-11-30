import { tryCatch } from "@mckio/utils";
import { isLocale, type Locale } from "@resume/i18n";
import {
	type PublicContent,
	publishedCvId,
	resolveLibrary,
	resolveProject,
} from "@resume/schemas";
import { nestMessages } from "@resume/utils";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { readLiveProjects } from "~/data/routes/projects.router";
import { readStoredSite } from "~/data/routes/site.router";
import {
	contentTag,
	LIBRARY_TAG,
	MESSAGES_KEY,
	messagesTag,
} from "~/lib/constants";
import { db } from "~/lib/db";
import { document, libraryEntry, message } from "~/lib/db/schema";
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

/** The whole library, in its own order — flattening to a language happens below. */
const readLibrary = unstable_cache(
	async () =>
		db
			.select({ id: libraryEntry.id, content: libraryEntry.content })
			.from(libraryEntry)
			.orderBy(asc(libraryEntry.kind), asc(libraryEntry.sortIndex)),
	[LIBRARY_TAG],
	{ tags: [LIBRARY_TAG] },
);

/** Confirms the chosen document still exists and is a CV before linking to it. */
const readDownloadableCv = async (id: string | null) => {
	if (!id) return null;

	const [row] = await db
		.select({ id: document.id, kind: document.kind })
		.from(document)
		.where(eq(document.id, id));

	return row && row.kind === "resume" ? row.id : null;
};

/**
 * Everything the portfolio renders, for one language, in one request.
 *
 * The page content is the **career library**, flattened into this language —
 * not a CV. Documents are assembled from the library, so they are downstream:
 * tailoring a CV for one application can never change what the website says.
 * A CV document is involved in exactly one way, as the file the download
 * button points at.
 *
 * One endpoint rather than several because the site needs all of it to render
 * a page, and several round trips would just be several chances for a partial
 * render. No session check: nothing here isn't already on the page it feeds.
 */
export const GET = async (
	_request: Request,
	{ params }: RouteContext<"/api/public/content/[locale]">,
) => {
	const { locale } = await params;

	if (!isLocale(locale)) return new Response("Unknown locale", { status: 404 });

	const [payload, error] = await tryCatch(async () => {
		const site = await readStoredSite();

		const [messages, projects, library, cvId] = await Promise.all([
			readCatalog(locale),
			readLiveProjects(),
			readLibrary(),
			readDownloadableCv(site ? publishedCvId(site, locale) : null),
		]);

		const { experience, education, skills, languages, hobbies, links } =
			resolveLibrary(library, locale);

		return {
			locale,
			experience,
			education,
			skills,
			languages,
			hobbies,
			links,
			messages,
			site,
			projects: projects.map(({ id, content }) =>
				resolveProject(id, content, locale),
			),
			cvUrl: cvId ? `${baseUrl}/api/public/cv/${cvId}` : null,
		} satisfies PublicContent;
	});

	if (error) {
		console.error("Could not assemble the public content", { locale, error });

		return new Response("Could not assemble the content", { status: 500 });
	}

	return Response.json(payload, {
		headers: {
			// Deliberately uncached at the edge. The portfolio holds the only
			// cache that matters and is told the moment it's stale — a CDN copy
			// in front of this just means the regeneration triggered by a save
			// can be served the very payload that save invalidated, and then
			// cached on the portfolio until the *next* save.
			"Cache-Control": "no-store",
			"Cache-Tag": contentTag(locale),
		},
	});
};
