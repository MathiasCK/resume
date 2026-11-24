/**
 * Imports the portfolio's bundled content into the CMS — the message catalogs,
 * the social links, and the sections in their current order. Run it once per
 * environment to get from "the site renders from its fallback" to "the site
 * renders from the database".
 *
 * Safe to re-run: messages are upserted key by key, so anything already edited
 * in the CMS is overwritten back to what shipped, and anything added in the
 * CMS is left alone. Pass `--only-missing` to fill gaps without clobbering.
 *
 *   bun run seed-cms [--only-missing]
 */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { LOCALES } from "@resume/i18n";
import { emptySite, siteSettingsSchema } from "@resume/schemas";
import { flattenMessages } from "@resume/utils";
import { eq, sql } from "drizzle-orm";
import { SITE_KEY } from "~/lib/constants";
import { db } from "~/lib/db";
import { message, setting, user } from "~/lib/db/schema";

const onlyMissing = process.argv.includes("--only-missing");

const portfolio = (path: string) =>
	fileURLToPath(new URL(`../../portfolio/${path}`, import.meta.url));

const readJson = async (path: string) =>
	JSON.parse(await readFile(portfolio(path), "utf8")) as Record<
		string,
		unknown
	>;

const seedMessages = async () => {
	let written = 0;

	for (const locale of LOCALES) {
		const catalog = await readJson(`messages/${locale}.json`);
		const rows = Object.entries(flattenMessages(catalog)).map(
			([key, value]) => ({ locale, key, value }),
		);

		if (rows.length === 0) continue;

		// One statement per locale rather than per key — a few hundred round
		// trips over an HTTP database driver is a noticeably long minute.
		const insert = db.insert(message).values(rows);

		await (onlyMissing
			? insert.onConflictDoNothing()
			: insert.onConflictDoUpdate({
					target: [message.locale, message.key],
					set: { value: sql`excluded.value`, updatedAt: new Date() },
				}));

		written += rows.length;
		console.log(`  ${locale}: ${rows.length} keys`);
	}

	return written;
};

const seedSite = async () => {
	const [existing] = await db
		.select()
		.from(setting)
		.where(eq(setting.key, SITE_KEY));

	if (existing && onlyMissing) {
		console.log("  site settings already exist — left alone");

		return;
	}

	// Read off the portfolio's own fallback rather than retyped here, so the
	// seed can never disagree with what the site renders without a database.
	const { socials } = (await import(portfolio("data/fallback/site.ts"))) as {
		socials: readonly { label: string; href: string }[];
	};

	const value = siteSettingsSchema.parse({
		...emptySite(),
		socials: socials.map((social, index) => ({
			id: `social-${index}`,
			label: social.label,
			url: social.href,
		})),
	});

	await db
		.insert(setting)
		.values({ key: SITE_KEY, value })
		.onConflictDoUpdate({
			target: setting.key,
			set: { value, updatedAt: new Date() },
		});

	console.log(`  site settings: ${value.socials.length} links`);
};

const main = async () => {
	const [owner] = await db.select({ id: user.id }).from(user).limit(1);

	if (!owner) {
		throw new Error(
			"No user yet — run `bun run create-user` before seeding the CMS.",
		);
	}

	console.log(
		onlyMissing
			? "Filling in what's missing…"
			: "Seeding the CMS from the portfolio…",
	);

	const keys = await seedMessages();
	await seedSite();

	console.log(
		`\nDone — ${keys} message rows. Publish a CV under Site and the portfolio is live off the database.`,
	);
};

await main();

process.exit(0);
