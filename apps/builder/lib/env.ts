import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	server: {
		DATABASE_URL: z.string().min(1).describe("Neon Postgres connection string"),
		BETTER_AUTH_SECRET: z.string().min(1).describe("openssl rand -base64 32"),
		BETTER_AUTH_URL: z.string().min(1).default("https://localhost:3000"),
		AI_GATEWAY_API_KEY: z
			.string()
			.min(1)
			.optional()
			.describe("Vercel AI Gateway key — not needed on Vercel (OIDC)"),
		AI_GATEWAY_MODEL: z
			.string()
			.min(1)
			.default("anthropic/claude-sonnet-5.5")
			.describe("Any id from https://ai-gateway.vercel.sh/v1/models"),
		VERCEL_OIDC_TOKEN: z.string().min(1).optional(),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
