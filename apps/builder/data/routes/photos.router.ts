import type { InferRouterOutputs } from "@mrpc/core";
import { del } from "@vercel/blob";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { authedProcedure, requireUser } from "~/data";
import { db } from "~/lib/db";
import { document, photo } from "~/lib/db/schema";

export const photosRouter = {
	list: authedProcedure.handler(({ context }) => {
		const userId = requireUser(context);

		return db
			.select()
			.from(photo)
			.where(eq(photo.userId, userId))
			.orderBy(desc(photo.createdAt));
	}),

	/**
	 * Deleting a photo also unsets it on any document still pointing at it —
	 * otherwise those CVs would render against a dead URL.
	 */
	remove: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			const [row] = await db
				.select()
				.from(photo)
				.where(and(eq(photo.id, id), eq(photo.userId, userId)));

			if (!row) return;

			await db
				.update(document)
				.set({
					content: sql`jsonb_set(${document.content}, '{profile,photoUrl}', '""'::jsonb)`,
				})
				.where(
					and(
						eq(document.userId, userId),
						sql`${document.content} #>> '{profile,photoUrl}' = ${row.url}`,
					),
				);

			await db.delete(photo).where(eq(photo.id, id));
			await del(row.url);

			return { url: row.url };
		}),
};

export type PhotosRoute = InferRouterOutputs<typeof photosRouter>;
export type Photo = PhotosRoute["list"][number];
