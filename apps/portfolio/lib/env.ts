import type { Locale } from "@resume/i18n";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	clientPrefix: "NEXT_PUBLIC_",
	client: {
		/**
		 * Full URL of the CV to hand out — the builder's public render route for
		 * one document, e.g. `https://<builder>/api/public/cv/<id>`. The whole URL
		 * rather than a host plus an id, so changing which CV is published is a
		 * config change in one place.
		 */
		NEXT_PUBLIC_CV_URL_EN: z.url(),
		/** Optional: a separate Norwegian CV. Falls back to the English one. */
		NEXT_PUBLIC_CV_URL_NO: z.url().optional(),
	},
	runtimeEnv: {
		NEXT_PUBLIC_CV_URL_EN: process.env.NEXT_PUBLIC_CV_URL_EN,
		NEXT_PUBLIC_CV_URL_NO: process.env.NEXT_PUBLIC_CV_URL_NO,
	},
	emptyStringAsUndefined: true,
});

/**
 * Which file a reader takes away. Norwegian is an override rather than a
 * requirement: until a Norwegian CV exists in the builder, both languages hand
 * out the same document instead of 404ing.
 */
export const cvUrlFor = (locale: Locale) =>
	(locale === "no" ? env.NEXT_PUBLIC_CV_URL_NO : undefined) ??
	env.NEXT_PUBLIC_CV_URL_EN;
