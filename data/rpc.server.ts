import { createSRPCCaller } from "@srpc/core/server";
import { headers } from "next/headers";
import { type AppRouter, appRouter } from "~/data/routes/router";
import { auth } from "~/lib/auth";

export const rpc = createSRPCCaller<AppRouter>({
	router: appRouter,
	createContext: async () => ({
		session: await auth.api.getSession({ headers: await headers() }),
	}),
});
