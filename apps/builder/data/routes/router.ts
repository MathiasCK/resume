import "server-only";

import type { InferRouterOutputs } from "@srpc/core";
import { documentsRouter } from "~/data/routes/documents.router";
import { libraryRouter } from "~/data/routes/library.router";
import { messagesRouter } from "~/data/routes/messages.router";
import { photosRouter } from "~/data/routes/photos.router";
import { projectsRouter } from "~/data/routes/projects.router";
import { siteRouter } from "~/data/routes/site.router";
import { s } from "~/data/srpc";

export const appRouter = s.router({
	documents: documentsRouter,
	photos: photosRouter,
	/* The portfolio CMS, plus the library that feeds the documents. */
	library: libraryRouter,
	messages: messagesRouter,
	projects: projectsRouter,
	site: siteRouter,
});

export type AppRouter = typeof appRouter;

export type RouterOutputs = InferRouterOutputs<AppRouter>;
