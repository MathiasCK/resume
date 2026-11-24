import {
	emptyLibraryEntry,
	type LibraryContent,
	type LibraryKind,
	libraryContentSchema,
	libraryKindSchema,
} from "@resume/schemas";
import { type InferRouterOutputs, SRPCError } from "@srpc/core";
import { and, asc, eq, sql } from "drizzle-orm";
import { requireUser, s } from "~/data/srpc";
import { db } from "~/lib/db";
import { libraryEntry } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

const notFound = () => new SRPCError("Library entry not found", "NOT_FOUND");

const parseRow = <T extends { content: unknown }>(row: T) => ({
	...row,
	content: libraryContentSchema.parse(row.content),
});

/**
 * The library *is* the portfolio's content — the page renders straight off it,
 * and CV documents are assembled from it rather than the other way round. So
 * every write here revalidates the site, exactly like the other CMS routers.
 *
 * Picking an entry into a CV copies it, so a document that already quoted an
 * entry is deliberately left alone when that entry later changes.
 */
export const libraryRouter = s.router({
	/** Everything, or one kind — the picker asks for the kind it is filling. */
	list: async (ctx, kind?: LibraryKind) => {
		const userId = requireUser(ctx);

		const rows = await db
			.select()
			.from(libraryEntry)
			.where(
				kind
					? and(
							eq(libraryEntry.userId, userId),
							eq(libraryEntry.kind, libraryKindSchema.parse(kind)),
						)
					: eq(libraryEntry.userId, userId),
			)
			.orderBy(asc(libraryEntry.kind), asc(libraryEntry.sortIndex));

		return rows.map(parseRow);
	},

	create: async (ctx, { kind }: { kind: LibraryKind }) => {
		const userId = requireUser(ctx);
		const parsedKind = libraryKindSchema.parse(kind);

		const [{ next } = { next: 0 }] = await db
			.select({
				next: sql<number>`coalesce(max(${libraryEntry.sortIndex}), -1) + 1`,
			})
			.from(libraryEntry)
			.where(
				and(eq(libraryEntry.userId, userId), eq(libraryEntry.kind, parsedKind)),
			);

		// The whole row, not just its id: the editor appends what comes back
		// straight into its list, so adding an entry is one round trip and the
		// new card is ready to type into.
		const [row] = await db
			.insert(libraryEntry)
			.values({
				userId,
				kind: parsedKind,
				sortIndex: next,
				content: emptyLibraryEntry(parsedKind),
			})
			.returning();

		await revalidateContent();

		return parseRow(row);
	},

	update: async (
		ctx,
		{ id, content }: { id: string; content: LibraryContent },
	) => {
		const userId = requireUser(ctx);

		const [updated] = await db
			.update(libraryEntry)
			.set({
				content: libraryContentSchema.parse(content),
				updatedAt: new Date(),
			})
			.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)))
			.returning({ updatedAt: libraryEntry.updatedAt });

		if (!updated) throw notFound();

		await revalidateContent();

		return updated;
	},

	remove: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

		await db
			.delete(libraryEntry)
			.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)));

		await revalidateContent();
	},

	reorder: async (ctx, { ids }: { ids: string[] }) => {
		const userId = requireUser(ctx);

		await Promise.all(
			ids.map((id, sortIndex) =>
				db
					.update(libraryEntry)
					.set({ sortIndex })
					.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId))),
			),
		);

		await revalidateContent();
	},
});

export type LibraryRoute = InferRouterOutputs<typeof libraryRouter>;
export type StoredLibraryEntry = LibraryRoute["list"][number];
