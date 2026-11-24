import {
	emptyProject,
	type ProjectContent,
	projectContentSchema,
} from "@resume/schemas";
import { type InferRouterOutputs, SRPCError } from "@srpc/core";
import { and, asc, eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireUser, s } from "~/data/srpc";
import { PROJECTS_KEY, PROJECTS_TAG } from "~/lib/constants";
import { db } from "~/lib/db";
import { project } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

const notFound = () => new SRPCError("Project not found", "NOT_FOUND");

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

export const projectsRouter = s.router({
	list: async (ctx) => {
		const userId = requireUser(ctx);

		const rows = await db
			.select()
			.from(project)
			.where(eq(project.userId, userId))
			.orderBy(asc(project.sortIndex));

		return rows.map(parseRow);
	},

	create: async (ctx) => {
		const userId = requireUser(ctx);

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
	},

	update: async (
		ctx,
		{
			id,
			content,
			live,
		}: { id: string; content?: ProjectContent; live?: boolean },
	) => {
		const userId = requireUser(ctx);

		const [updated] = await db
			.update(project)
			.set({
				...(content !== undefined && {
					content: projectContentSchema.parse(content),
				}),
				...(live !== undefined && { live }),
				updatedAt: new Date(),
			})
			.where(and(eq(project.id, id), eq(project.userId, userId)))
			.returning({ updatedAt: project.updatedAt });

		if (!updated) throw notFound();

		await revalidateContent();

		return updated;
	},

	remove: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

		await db
			.delete(project)
			.where(and(eq(project.id, id), eq(project.userId, userId)));

		await revalidateContent();
	},

	/** The whole order at once — the editor sends the list it just dragged into shape. */
	reorder: async (ctx, { ids }: { ids: string[] }) => {
		const userId = requireUser(ctx);

		await Promise.all(
			ids.map((id, sortIndex) =>
				db
					.update(project)
					.set({ sortIndex })
					.where(and(eq(project.id, id), eq(project.userId, userId))),
			),
		);

		await revalidateContent();
	},
});

export type ProjectsRoute = InferRouterOutputs<typeof projectsRouter>;
export type StoredProject = ProjectsRoute["list"][number];
