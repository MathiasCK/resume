import {
	type DocumentContent,
	type DocumentKind,
	documentKindSchema,
	emptyContent,
	isResume,
	parseContent,
} from "@resume/schemas";
import { type InferRouterOutputs, SRPCError } from "@srpc/core";
import { and, desc, eq } from "drizzle-orm";
import { requireUser, s } from "~/data/srpc";
import { db } from "~/lib/db";
import { document } from "~/lib/db/schema";
import { resolveDocument } from "~/lib/resolve-document";

const DEFAULT_TITLES: Record<DocumentKind, string> = {
	resume: "Untitled CV",
	"cover-letter": "Untitled cover letter",
};

const notFound = () => new SRPCError("Document not found", "NOT_FOUND");

export const documentsRouter = s.router({
	/** Everything but the body — enough for the dashboard cards. */
	list: async (ctx) => {
		const userId = requireUser(ctx);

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
	},

	get: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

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
	},

	create: async (
		ctx,
		{ kind, title }: { kind: DocumentKind; title?: string },
	) => {
		const userId = requireUser(ctx);
		const parsedKind = documentKindSchema.parse(kind);

		const [row] = await db
			.insert(document)
			.values({
				userId,
				kind: parsedKind,
				title: title?.trim() || DEFAULT_TITLES[parsedKind],
				content: emptyContent(parsedKind),
			})
			.returning({ id: document.id });

		return row;
	},

	/**
	 * Partial save — the editor sends the title on rename and the whole body on
	 * autosave. Content is re-parsed against its schema so a stale client can't
	 * write a shape the templates don't understand.
	 */
	update: async (
		ctx,
		{
			id,
			title,
			content,
		}: { id: string; title?: string; content?: DocumentContent },
	) => {
		const userId = requireUser(ctx);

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
	},

	duplicate: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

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
	},

	remove: async (ctx, { id }: { id: string }) => {
		const userId = requireUser(ctx);

		await db
			.delete(document)
			.where(and(eq(document.id, id), eq(document.userId, userId)));
	},
});

export type DocumentsRoute = InferRouterOutputs<typeof documentsRouter>;
export type DocumentSummary = DocumentsRoute["list"][number];
export type StoredDocument = DocumentsRoute["get"];
