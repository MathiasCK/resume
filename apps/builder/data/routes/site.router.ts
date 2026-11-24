import {
	emptySite,
	type SiteSettings,
	siteSettingsSchema,
} from "@resume/schemas";
import type { InferRouterOutputs } from "@srpc/core";
import { and, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireUser, s } from "~/data/srpc";
import { SITE_KEY, settingTag } from "~/lib/constants";
import { db } from "~/lib/db";
import { document, setting } from "~/lib/db/schema";
import { revalidateContent } from "~/lib/revalidate";

/**
 * Settings are read through the schema rather than trusted as stored, so a row
 * written before a field existed still comes back fully populated — the same
 * bargain `document.content` makes, and the reason adding a setting never
 * needs a migration.
 */
export const readStoredSite = unstable_cache(
	async (): Promise<SiteSettings | null> => {
		const [row] = await db
			.select()
			.from(setting)
			.where(eq(setting.key, SITE_KEY));

		// Null rather than defaults, so the public feed can tell "nothing has
		// been saved yet" from "saved with no links" — the first falls back to
		// what shipped with the site, the second is a deliberate empty list.
		return row ? siteSettingsSchema.parse(row.value) : null;
	},
	[SITE_KEY],
	{ tags: [settingTag(SITE_KEY)] },
);

/** The same settings with every gap filled — what the editor loads. */
export const readSite = async () => (await readStoredSite()) ?? emptySite();

export const siteRouter = s.router({
	get: async (ctx) => {
		requireUser(ctx);

		return readSite();
	},

	/** The CVs that can be published — every resume in the library, newest first. */
	publishable: async (ctx) => {
		const userId = requireUser(ctx);

		return db
			.select({
				id: document.id,
				title: document.title,
				updatedAt: document.updatedAt,
			})
			.from(document)
			.where(and(eq(document.userId, userId), eq(document.kind, "resume")))
			.orderBy(desc(document.updatedAt));
	},

	/**
	 * Whole-object save. The form holds the settings in state and writes them
	 * back as one row, so there's no field-by-field merge to get wrong — and
	 * the schema parse means a stale client can't widen the shape.
	 */
	save: async (ctx, settings: SiteSettings) => {
		requireUser(ctx);

		const value = siteSettingsSchema.parse(settings);

		await db
			.insert(setting)
			.values({ key: SITE_KEY, value })
			.onConflictDoUpdate({
				target: setting.key,
				set: { value, updatedAt: new Date() },
			});

		await revalidateContent();

		return value;
	},
});

export type SiteRoute = InferRouterOutputs<typeof siteRouter>;
export type PublishableCv = SiteRoute["publishable"][number];
