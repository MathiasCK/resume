import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		DATABASE_URL: z.string().min(1).describe("Neon Postgres connection string"),
		BETTER_AUTH_SECRET: z.string().min(1).describe("openssl rand -base64 32"),
		BETTER_AUTH_URL: z
			.string()
			.min(1)
			.optional()
			.describe("Overrides the origin derived from the Vercel environment"),
		AI_GATEWAY_API_KEY: z
			.string()
			.min(1)
			.optional()
			.describe("Not needed on Vercel — the OIDC token authenticates instead"),
		AI_GATEWAY_MODEL: z
			.string()
			.min(1)
			.default("anthropic/claude-sonnet-5.5")
			.describe("Any id from https://ai-gateway.vercel.sh/v1/models"),
		PORTFOLIO_URL: z
			.url()
			.optional()
			.describe(
				"Origin of the portfolio to bust the cache on after a CMS save",
			),
		REVALIDATE_SECRET: z
			.string()
			.min(1)
			.optional()
			.describe("Shared with the portfolio — must match on both sides"),
		VERCEL_OIDC_TOKEN: z.string().min(1).optional(),
		VERCEL_ENV: z.enum(["production", "preview", "development"]).optional(),
		VERCEL_URL: z.string().min(1).optional(),
		VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});

/**
 * The origin Better Auth signs cookies and builds callbacks for. It has to be
 * the origin the browser is actually on, which is why it can't be a single
 * hardcoded value: every preview deployment gets its own hostname, and
 * production should follow the custom domain once one is attached.
 *
 * `BETTER_AUTH_URL` still wins when set — locally that's how you point it at
 * `https://localhost:3000`, since the dev server runs with `--experimental-https`.
 */
export const baseUrl =
	env.BETTER_AUTH_URL ??
	(env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL
		? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
		: env.VERCEL_ENV === "preview" && env.VERCEL_URL
			? `https://${env.VERCEL_URL}`
			: "https://localhost:3000");
