import { type InferRouterOutputs, RPCError } from "@mrpc/core";
import {
	emptyLibraryEntry,
	libraryContentSchema,
	libraryKindSchema,
} from "@resume/schemas";
import { and, asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { authedProcedure, requireUser } from "~/data";
import { db } from "~/lib/db";
import { libraryEntry } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

const notFound = () =>
	new RPCError("NOT_FOUND", { message: "Library entry not found" });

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
export const libraryRouter = {
	/** Everything, or one kind — the picker asks for the kind it is filling. */
	list: authedProcedure
		.input(z.object({ kind: libraryKindSchema.optional() }))
		.handler(async ({ context, input: { kind } }) => {
			const userId = requireUser(context);

			const rows = await db
				.select()
				.from(libraryEntry)
				.where(
					kind
						? and(eq(libraryEntry.userId, userId), eq(libraryEntry.kind, kind))
						: eq(libraryEntry.userId, userId),
				)
				.orderBy(asc(libraryEntry.kind), asc(libraryEntry.sortIndex));

			return rows.map(parseRow);
		}),

	create: authedProcedure
		.input(z.object({ kind: libraryKindSchema }))
		.handler(async ({ context, input: { kind } }) => {
			const userId = requireUser(context);

			const [{ next } = { next: 0 }] = await db
				.select({
					next: sql<number>`coalesce(max(${libraryEntry.sortIndex}), -1) + 1`,
				})
				.from(libraryEntry)
				.where(
					and(eq(libraryEntry.userId, userId), eq(libraryEntry.kind, kind)),
				);

			// The whole row, not just its id: the editor appends what comes back
			// straight into its list, so adding an entry is one round trip and the
			// new card is ready to type into.
			const [row] = await db
				.insert(libraryEntry)
				.values({
					userId,
					kind,
					sortIndex: next,
					content: emptyLibraryEntry(kind),
				})
				.returning();

			await revalidateContent();

			return parseRow(row);
		}),

	update: authedProcedure
		.input(z.object({ id: z.string(), content: libraryContentSchema }))
		.handler(async ({ context, input: { id, content } }) => {
			const userId = requireUser(context);

			const [updated] = await db
				.update(libraryEntry)
				.set({ content, updatedAt: new Date() })
				.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)))
				.returning({ updatedAt: libraryEntry.updatedAt });

			if (!updated) throw notFound();

			await revalidateContent();

			return updated;
		}),

	remove: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			await db
				.delete(libraryEntry)
				.where(and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)));

			await revalidateContent();
		}),

	reorder: authedProcedure
		.input(z.object({ ids: z.array(z.string()) }))
		.handler(async ({ context, input: { ids } }) => {
			const userId = requireUser(context);

			await Promise.all(
				ids.map((id, sortIndex) =>
					db
						.update(libraryEntry)
						.set({ sortIndex })
						.where(
							and(eq(libraryEntry.id, id), eq(libraryEntry.userId, userId)),
						),
				),
			);

			await revalidateContent();
		}),
};

export type LibraryRoute = InferRouterOutputs<typeof libraryRouter>;
export type StoredLibraryEntry = LibraryRoute["list"][number];
