import { SRPCError } from "@srpc/core";
import { initSRPC } from "@srpc/core/server";
import type { auth } from "~/lib/auth";

type Session = Awaited<ReturnType<typeof auth.api.getSession>>;

export type Context = { session: Session };

export const s = initSRPC().context<Context>();

/**
 * Every procedure in this app is per-user, so this both authenticates the
 * caller and hands back the id every query is scoped by. Unlike a bare
 * `internal: true` escape hatch, the in-process (Server Component) caller
 * resolves a real session too — see `data/rpc.server.ts`.
 */
export const requireUser = (ctx: Context) => {
	const id = ctx.session?.user.id;

	if (!id) throw new SRPCError("Unauthorized", "UNAUTHORIZED");

	return id;
};
