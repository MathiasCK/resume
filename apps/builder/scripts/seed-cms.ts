/**
 * Imports the portfolio's bundled UI copy into the CMS catalog, so a fresh
 * environment has every key editable under Translations instead of only the
 * ones someone has typed in by hand.
 *
 * Nothing else is seeded. Career data — roles, education, skills, languages,
 * hobbies, links — belongs in the Library, written once in both languages,
 * and the profile is three fields on the Settings page. Neither has a copy in
 * this repo any more, so neither has anything to import from.
 *
 * Safe to re-run: `--only-missing` fills gaps and leaves edited values alone;
 * without it, every key is reset to what shipped with the build.
 *
 *   bun run seed-cms [--only-missing]
 */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { LOCALES } from "@resume/i18n";
import { flattenMessages } from "@resume/utils";
import { sql } from "drizzle-orm";
import { db } from "~/lib/db";
import { message, user } from "~/lib/db/schema";

const onlyMissing = process.argv.includes("--only-missing");

const portfolio = (path: string) =>
	fileURLToPath(new URL(`../../portfolio/${path}`, import.meta.url));

const seedMessages = async () => {
	let written = 0;

	for (const locale of LOCALES) {
		const catalog = JSON.parse(
			await readFile(portfolio(`messages/${locale}.json`), "utf8"),
		) as Record<string, unknown>;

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

const main = async () => {
	const [owner] = await db.select({ id: user.id }).from(user).limit(1);

	if (!owner) {
		throw new Error(
			"No user yet — run `bun run create-user` before seeding the CMS.",
		);
	}

	console.log(
		onlyMissing ? "Filling in missing copy…" : "Seeding the CMS catalog…",
	);

	const keys = await seedMessages();

	console.log(
		`\nDone — ${keys} message rows. Fill in the Library and the Settings page; the portfolio renders whatever is there.`,
	);
};

await main();

process.exit(0);
