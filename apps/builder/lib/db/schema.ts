import type { DocumentContent, DocumentKind } from "@resume/schemas";
import {
	boolean,
	index,
	jsonb,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("emailVerified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("createdAt")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updatedAt")
		.$defaultFn(() => new Date())
		.notNull(),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expiresAt").notNull(),
	token: text("token").notNull().unique(),
	ipAddress: text("ipAddress"),
	userAgent: text("userAgent"),
	userId: text("userId")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull(),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("accountId").notNull(),
	providerId: text("providerId").notNull(),
	userId: text("userId")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("accessToken"),
	refreshToken: text("refreshToken"),
	idToken: text("idToken"),
	accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
	refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("createdAt").notNull(),
	updatedAt: timestamp("updatedAt").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expiresAt").notNull(),
	createdAt: timestamp("createdAt").$defaultFn(() => new Date()),
	updatedAt: timestamp("updatedAt").$defaultFn(() => new Date()),
});

/**
 * One row per CV or cover letter. The editable body is a single JSONB blob
 * validated by the zod schema for its `kind` on the way in and out, so adding
 * a field to a template never needs a migration.
 */
export const document = pgTable(
	"document",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("userId")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		kind: text("kind").$type<DocumentKind>().notNull(),
		title: text("title").notNull(),
		content: jsonb("content").$type<DocumentContent>().notNull(),
		createdAt: timestamp("createdAt").notNull().defaultNow(),
		updatedAt: timestamp("updatedAt").notNull().defaultNow(),
	},
	(t) => [index("document_user_idx").on(t.userId, t.updatedAt)],
);

/**
 * The photo library. Uploads accumulate here and a document references one by
 * URL, so the same headshot can be reused across CVs — or a different one
 * picked per application.
 */
export const photo = pgTable(
	"photo",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("userId")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		url: text("url").notNull(),
		createdAt: timestamp("createdAt").notNull().defaultNow(),
	},
	(t) => [index("photo_user_idx").on(t.userId, t.createdAt)],
);
