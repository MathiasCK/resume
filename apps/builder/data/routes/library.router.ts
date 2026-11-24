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

const notFound = () => new SRPCError("Library entry not found", "NOT_FOUND");

const parseRow = <T extends { content: unknown }>(row: T) => ({
	...row,
	content: libraryContentSchema.parse(row.content),
});

/**
 * The library never touches the portfolio directly — it feeds documents, and a
 * document feeds the site. So nothing here revalidates: picking an entry into
 * a CV is a document edit, and publishing that CV is what the site sees.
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

		return updated;
	},

	remove: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

		await db
			.delete(libraryEntry)
			.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)));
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
	},
});

export type LibraryRoute = InferRouterOutputs<typeof libraryRouter>;
export type StoredLibraryEntry = LibraryRoute["list"][number];
