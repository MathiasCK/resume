import { tryCatch } from "@mckio/utils";
import type { RouterClient } from "@mrpc/core";
import { createCaller } from "@mrpc/core/server";
import { headers } from "next/headers";
import { appRouter } from "~/data/routes";
import { auth } from "~/lib/auth";

export const rpc: RouterClient<typeof appRouter> = createCaller(appRouter, {
	context: async () => {
		const [session] = await tryCatch(
			auth.api.getSession({ headers: await headers() }),
		);

		return { session: session ?? null };
	},
});
