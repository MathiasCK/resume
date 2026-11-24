import type { Locale } from "@resume/i18n";
import { nestMessages } from "@resume/utils";
import type { InferRouterOutputs } from "@srpc/core";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireUser, s } from "~/data/srpc";
import { MESSAGES_KEY, messagesTag } from "~/lib/constants";
import { db } from "~/lib/db";
import { message } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

export const messagesRouter = s.router({
	/** Every key with each language's value beside it — what the editor lists. */
	entries: async (ctx) => {
		requireUser(ctx);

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
	},

	/** One language's catalog, nested and cached — what the site renders from. */
	getCatalog: async (_ctx, locale: Locale) =>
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

	upsert: async (
		ctx,
		{ locale, key, value }: { locale: Locale; key: string; value: string },
	) => {
		requireUser(ctx);

		await db
			.insert(message)
			.values({ locale, key, value })
			.onConflictDoUpdate({
				target: [message.locale, message.key],
				set: { value, updatedAt: new Date() },
			});

		await revalidateContent([locale]);
	},

	/** Removes the key in every language — a key exists for all of them or none. */
	deleteKey: async (ctx, key: string) => {
		requireUser(ctx);

		await db.delete(message).where(eq(message.key, key));

		await revalidateContent();
	},

	renameKey: async (
		ctx,
		{ oldKey, newKey }: { oldKey: string; newKey: string },
	) => {
		requireUser(ctx);

		await db
			.update(message)
			.set({ key: newKey, updatedAt: new Date() })
			.where(eq(message.key, oldKey));

		await revalidateContent();
	},
});

export type MessagesRoute = InferRouterOutputs<typeof messagesRouter>;
export type MessageEntry = MessagesRoute["entries"][number];
