import type { AsyncReturnType } from "@mckio/utils";
import { init, RPCError } from "@mrpc/core";
import type { auth } from "~/lib/auth";

type Session = AsyncReturnType<typeof auth.api.getSession>;

export type Context = { session: Session };

const base = init<Context>();

/**
 * Every procedure in this app is per-user, so the guard is the floor rather
 * than an opt-in. Unlike a bare `internal: true` escape hatch, the in-process
 * (Server Component) caller resolves a real session too — see
 * `data/rpc.server.ts`.
 */
export const authedProcedure = base.use(({ context, next }) => {
	if (!context.session) throw new RPCError("UNAUTHORIZED");

	return next();
});

/**
 * Middleware guards but can't narrow the context, so a handler that needs the
 * id the query is scoped by asks for it here.
 */
export const requireUser = (context: Context) => {
	const id = context.session?.user.id;

	if (!id) throw new RPCError("UNAUTHORIZED");

	return id;
};
