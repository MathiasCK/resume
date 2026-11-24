import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	clientPrefix: "NEXT_PUBLIC_",
	client: {
		/**
		 * Origin of the builder, which is also the CMS — the site reads
		 * `/api/public/content/[locale]` from it and links the CV download at the
		 * URL that payload hands back.
		 */
		NEXT_PUBLIC_BUILDER_URL: z.url(),
	},
	server: {
		/** Shared with the builder, which calls `/api/revalidate` after a save. */
		REVALIDATE_SECRET: z.string().min(1).optional(),
	},
	runtimeEnv: {
		NEXT_PUBLIC_BUILDER_URL: process.env.NEXT_PUBLIC_BUILDER_URL,
		REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
	},
	emptyStringAsUndefined: true,
});
