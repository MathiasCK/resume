import { type InferRouterOutputs, RPCError } from "@mrpc/core";
import { emptyProject, projectContentSchema } from "@resume/schemas";
import { and, asc, eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { authedProcedure, requireUser } from "~/data";
import { PROJECTS_KEY, PROJECTS_TAG } from "~/lib/constants";
import { db } from "~/lib/db";
import { project } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

const notFound = () =>
	new RPCError("NOT_FOUND", { message: "Project not found" });

const parseRow = <T extends { content: unknown }>(row: T) => ({
	...row,
	content: projectContentSchema.parse(row.content ?? {}),
});

/** Only what the site is allowed to show, in the order it should show it. */
export const readLiveProjects = unstable_cache(
	async () => {
		const rows = await db
			.select({ id: project.id, content: project.content })
			.from(project)
			.where(eq(project.live, true))
			.orderBy(asc(project.sortIndex));

		return rows.map(parseRow);
	},
	[PROJECTS_KEY],
	{ tags: [PROJECTS_TAG] },
);

export const projectsRouter = {
	list: authedProcedure.handler(async ({ context }) => {
		const userId = requireUser(context);

		const rows = await db
			.select()
			.from(project)
			.where(eq(project.userId, userId))
			.orderBy(asc(project.sortIndex));

		return rows.map(parseRow);
	}),

	create: authedProcedure.handler(async ({ context }) => {
		const userId = requireUser(context);

		// Appended, not prepended: a new project starts at the bottom of the list
		// and is dragged up once it's worth showing first.
		const [{ next } = { next: 0 }] = await db
			.select({
				next: sql<number>`coalesce(max(${project.sortIndex}), -1) + 1`,
			})
			.from(project)
			.where(eq(project.userId, userId));

		// The whole row, not just its id: the editor appends what comes back
		// straight into its list, so adding a project is one round trip and the
		// new card is ready to fill in.
		const [row] = await db
			.insert(project)
			.values({ userId, content: emptyProject(), sortIndex: next })
			.returning();

		await revalidateContent();

		return parseRow(row);
	}),

	update: authedProcedure
		.input(
			z.object({
				id: z.string(),
				content: projectContentSchema.optional(),
				live: z.boolean().optional(),
			}),
		)
		.handler(async ({ context, input: { id, content, live } }) => {
			const userId = requireUser(context);

			const [updated] = await db
				.update(project)
				.set({
					...(content !== undefined && { content }),
					...(live !== undefined && { live }),
					updatedAt: new Date(),
				})
				.where(and(eq(project.id, id), eq(project.userId, userId)))
				.returning({ updatedAt: project.updatedAt });

			if (!updated) throw notFound();

			await revalidateContent();

			return updated;
		}),

	remove: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			await db
				.delete(project)
				.where(and(eq(project.id, id), eq(project.userId, userId)));

			await revalidateContent();
		}),

	/** The whole order at once — the editor sends the list it just dragged into shape. */
	reorder: authedProcedure
		.input(z.object({ ids: z.array(z.string()) }))
		.handler(async ({ context, input: { ids } }) => {
			const userId = requireUser(context);

			await Promise.all(
				ids.map((id, sortIndex) =>
					db
						.update(project)
						.set({ sortIndex })
						.where(and(eq(project.id, id), eq(project.userId, userId))),
				),
			);

			await revalidateContent();
		}),
};

export type ProjectsRoute = InferRouterOutputs<typeof projectsRouter>;
export type StoredProject = ProjectsRoute["list"][number];
