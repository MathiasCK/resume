import type { InferRouterOutputs } from "@mrpc/core";
import type { Locale } from "@resume/i18n";
import { LOCALES } from "@resume/i18n";
import { nestMessages } from "@resume/utils";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { authedProcedure } from "~/data";
import { MESSAGES_KEY, messagesTag } from "~/lib/constants";
import { db } from "~/lib/db";
import { message } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

const localeSchema = z.enum(LOCALES);

export const messagesRouter = {
	/** Every key with each language's value beside it — what the editor lists. */
	entries: authedProcedure.handler(async () => {
		const rows = await db.select().from(message);
		const byKey = new Map<string, Partial<Record<Locale, string>>>();

		for (const row of rows) {
			const values = byKey.get(row.key) ?? {};

			values[row.locale] = row.value;
			byKey.set(row.key, values);
		}

		return [...byKey.entries()]
			.map(([key, values]) => ({ key, values }))
			.sort((a, b) => a.key.localeCompare(b.key));
	}),

	/** One language's catalog, nested and cached — what the site renders from. */
	getCatalog: authedProcedure.input(localeSchema).handler(({ input: locale }) =>
		unstable_cache(
			async () => {
				const rows = await db
					.select({ key: message.key, value: message.value })
					.from(message)
					.where(eq(message.locale, locale));

				return nestMessages(
					Object.fromEntries(rows.map(({ key, value }) => [key, value])),
				);
			},
			[MESSAGES_KEY, locale],
			{ tags: [messagesTag(locale)] },
		)(),
	),

	upsert: authedProcedure
		.input(
			z.object({
				locale: localeSchema,
				key: z.string(),
				value: z.string(),
			}),
		)
		.handler(async ({ input: { locale, key, value } }) => {
			await db
				.insert(message)
				.values({ locale, key, value })
				.onConflictDoUpdate({
					target: [message.locale, message.key],
					set: { value, updatedAt: new Date() },
				});

			await revalidateContent([locale]);
		}),

	/** Removes the key in every language — a key exists for all of them or none. */
	deleteKey: authedProcedure
		.input(z.string())
		.handler(async ({ input: key }) => {
			await db.delete(message).where(eq(message.key, key));

			await revalidateContent();
		}),

	renameKey: authedProcedure
		.input(z.object({ oldKey: z.string(), newKey: z.string() }))
		.handler(async ({ input: { oldKey, newKey } }) => {
			await db
				.update(message)
				.set({ key: newKey, updatedAt: new Date() })
				.where(eq(message.key, oldKey));

			await revalidateContent();
		}),
};

export type MessagesRoute = InferRouterOutputs<typeof messagesRouter>;
export type MessageEntry = MessagesRoute["entries"][number];
