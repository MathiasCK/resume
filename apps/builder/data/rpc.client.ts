import type { RouterClient } from "@mrpc/core";
import { createClient } from "@mrpc/core/client";
import type { appRouter } from "~/data/routes";

export const rpc: RouterClient<typeof appRouter> = createClient<
	typeof appRouter
>({
	url: "/api/rpc",
});
