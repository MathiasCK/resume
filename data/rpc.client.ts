import { createSRPCClient } from "@srpc/core/client";
import * as transformer from "seroval";
import type { AppRouter } from "~/data/routes/router";

export const rpc = createSRPCClient<AppRouter>({
	endpoint: "/api/srpc",
	transformer,
});
