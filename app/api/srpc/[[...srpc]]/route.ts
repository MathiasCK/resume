import { srpcFetchApi } from "@srpc/core/server";
import { headers } from "next/headers";
import * as transformer from "seroval";
import { appRouter } from "~/data/routes/router";
import { auth } from "~/lib/auth";

const api = srpcFetchApi({
	endpoint: "/api/srpc",
	router: appRouter,
	transformer,
	createContext: async () => ({
		session: await auth.api.getSession({ headers: await headers() }),
	}),
});

export const GET = api.fetch;
export const POST = api.fetch;
export const PUT = api.fetch;
export const DELETE = api.fetch;
