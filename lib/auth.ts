import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "~/lib/db";
import * as schema from "~/lib/db/schema";
import { env } from "~/lib/env";

/**
 * Email + password, **invite-only** — there is no public sign-up route and
 * `disableSignUp` closes the API too. Seed accounts with `bun run create-user`.
 */
export const auth = betterAuth({
	baseURL: env.BETTER_AUTH_URL,
	secret: env.BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: "pg", schema }),
	emailAndPassword: { enabled: true, disableSignUp: true },
	plugins: [nextCookies()],
});
