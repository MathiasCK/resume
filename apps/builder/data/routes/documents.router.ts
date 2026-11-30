import { type InferRouterOutputs, RPCError } from "@mrpc/core";
import {
	type DocumentContent,
	type DocumentKind,
	documentKindSchema,
	emptyContent,
	isResume,
	parseContent,
} from "@resume/schemas";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { authedProcedure, requireUser } from "~/data";
import { db } from "~/lib/db";
import { document } from "~/lib/db/schema";
import { resolveDocument } from "~/lib/resolve-document";

const DEFAULT_TITLES: Record<DocumentKind, string> = {
	resume: "Untitled CV",
	"cover-letter": "Untitled cover letter",
};

const notFound = () =>
	new RPCError("NOT_FOUND", { message: "Document not found" });

/**
 * The body is validated against the row's own kind inside the handler, which
 * is the only place that knows it — so the input schema stops at "some
 * document content" and `parseContent` does the real narrowing.
 */
const documentContentSchema = z.custom<DocumentContent>();

export const documentsRouter = {
	/** Everything but the body — enough for the dashboard cards. */
	list: authedProcedure.handler(({ context }) => {
		const userId = requireUser(context);

		return db
			.select({
				id: document.id,
				kind: document.kind,
				title: document.title,
				createdAt: document.createdAt,
				updatedAt: document.updatedAt,
			})
			.from(document)
			.where(eq(document.userId, userId))
			.orderBy(desc(document.updatedAt));
	}),

	get: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			const [row] = await db
				.select()
				.from(document)
				.where(and(eq(document.id, id), eq(document.userId, userId)));

			if (!row) throw notFound();

			const content = parseContent(row.kind, row.content);

			return {
				...row,
				content: await resolveDocument(
					row.kind,
					content,
					isResume(row.kind, content) ? content.locale : "en",
				),
			};
		}),

	create: authedProcedure
		.input(z.object({ kind: documentKindSchema, title: z.string().optional() }))
		.handler(async ({ context, input: { kind, title } }) => {
			const userId = requireUser(context);

			const [row] = await db
				.insert(document)
				.values({
					userId,
					kind,
					title: title?.trim() || DEFAULT_TITLES[kind],
					content: emptyContent(kind),
				})
				.returning({ id: document.id });

			return row;
		}),

	/**
	 * Partial save — the editor sends the title on rename and the whole body on
	 * autosave. Content is re-parsed against its schema so a stale client can't
	 * write a shape the templates don't understand.
	 */
	update: authedProcedure
		.input(
			z.object({
				id: z.string(),
				title: z.string().optional(),
				content: documentContentSchema.optional(),
			}),
		)
		.handler(async ({ context, input: { id, title, content } }) => {
			const userId = requireUser(context);

			const [row] = await db
				.select({ kind: document.kind })
				.from(document)
				.where(and(eq(document.id, id), eq(document.userId, userId)));

			if (!row) throw notFound();

			const [updated] = await db
				.update(document)
				.set({
					...(title !== undefined && { title: title.trim() || "Untitled" }),
					...(content !== undefined && {
						content: parseContent(row.kind, content),
					}),
					updatedAt: new Date(),
				})
				.where(and(eq(document.id, id), eq(document.userId, userId)))
				.returning({ updatedAt: document.updatedAt });

			return updated;
		}),

	duplicate: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			const [source] = await db
				.select()
				.from(document)
				.where(and(eq(document.id, id), eq(document.userId, userId)));

			if (!source) throw notFound();

			const [row] = await db
				.insert(document)
				.values({
					userId,
					kind: source.kind,
					title: `${source.title} (copy)`,
					content: source.content,
				})
				.returning({ id: document.id });

			return row;
		}),

	remove: authedProcedure
		.input(z.object({ id: z.string() }))
		.handler(async ({ context, input: { id } }) => {
			const userId = requireUser(context);

			await db
				.delete(document)
				.where(and(eq(document.id, id), eq(document.userId, userId)));
		}),
};

export type DocumentsRoute = InferRouterOutputs<typeof documentsRouter>;
export type DocumentSummary = DocumentsRoute["list"][number];
export type StoredDocument = DocumentsRoute["get"];
