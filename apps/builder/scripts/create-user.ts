import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { auth } from "~/lib/auth";
import { db } from "~/lib/db";
import { account, user } from "~/lib/db/schema";

const [email, password, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ") || email;

if (!email || !password) {
	console.error('Usage: bun run create-user <email> <password> ["Full Name"]');
	process.exit(1);
}

const ctx = await auth.$context;
const hashed = await ctx.password.hash(password);
const now = new Date();

const [existing] = await db.select().from(user).where(eq(user.email, email));

if (existing) {
	await db
		.update(account)
		.set({ password: hashed, updatedAt: now })
		.where(eq(account.userId, existing.id));

	console.log(`Reset the password for ${email}.`);
	process.exit(0);
}

const userId = randomUUID();

await db.insert(user).values({
	id: userId,
	name,
	email,
	emailVerified: true,
	createdAt: now,
	updatedAt: now,
});

await db.insert(account).values({
	id: randomUUID(),
	accountId: userId,
	providerId: "credential",
	userId,
	password: hashed,
	createdAt: now,
	updatedAt: now,
});

console.log(`Created ${email}.`);
process.exit(0);
