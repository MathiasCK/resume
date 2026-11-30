import { createFetchHandler } from "@mrpc/core/server";
import { appRouter } from "~/data/routes";
import { auth } from "~/lib/auth";

const handler = createFetchHandler(appRouter, {
	prefix: "/api/rpc",
	context: async (request) => ({
		session: await auth.api.getSession({ headers: request.headers }),
	}),
});

export const GET = handler;
export const POST = handler;
