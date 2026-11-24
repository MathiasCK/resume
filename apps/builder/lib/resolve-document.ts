import type { Locale } from "@resume/i18n";
import {
	type DocumentContent,
	type DocumentKind,
	isResume,
	resolveLibrary,
	withLibrary,
} from "@resume/schemas";
import { asc } from "drizzle-orm";
import { db } from "~/lib/db";
import { libraryEntry } from "~/lib/db/schema";

/**
 * Fills in every entry a document picked out of the library.
 *
 * Both read paths go through here — the editor and the public PDF render — so
 * what you see while editing and what an employer downloads can never disagree
 * about a role you corrected in the CMS.
 *
 * Cover letters have nothing to resolve and are passed straight back.
 */
export const resolveDocument = async (
	kind: DocumentKind,
	content: DocumentContent,
	locale: Locale,
) => {
	if (!isResume(kind, content)) return content;

	const rows = await db
		.select({ id: libraryEntry.id, content: libraryEntry.content })
		.from(libraryEntry)
		.orderBy(asc(libraryEntry.sortIndex));

	return withLibrary(content, resolveLibrary(rows, locale));
};
