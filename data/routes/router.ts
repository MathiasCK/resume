import "server-only";

import type { InferRouterOutputs } from "@srpc/core";
import { documentsRouter } from "~/data/routes/documents.router";
import { s } from "~/data/srpc";

export const appRouter = s.router({
	documents: documentsRouter,
});

export type AppRouter = typeof appRouter;

export type RouterOutputs = InferRouterOutputs<AppRouter>;
