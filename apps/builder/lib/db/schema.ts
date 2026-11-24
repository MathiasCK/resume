import type { Locale } from "@resume/i18n";
import type {
	DocumentContent,
	DocumentKind,
	LibraryContent,
	LibraryKind,
	ProjectContent,
} from "@resume/schemas";
import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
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

/* -------------------------------------------------------------------------- */
/*                                     CMS                                    */
/* -------------------------------------------------------------------------- */

/**
 * The portfolio's message catalog — one row per key per language, flat, with
 * the dots in the key doing the nesting. Flat because the editor edits one
 * string at a time and a nested blob would make every save a read-modify-write
 * of the whole catalog.
 */
export const message = pgTable(
	"message",
	{
		locale: text("locale").$type<Locale>().notNull(),
		key: text("key").notNull(),
		value: text("value").notNull(),
		updatedAt: timestamp("updatedAt").notNull().defaultNow(),
	},
	(t) => [primaryKey({ columns: [t.locale, t.key] })],
);

/**
 * Key/value settings. One JSONB value per key, validated by its own zod schema
 * on the way out — `site` is the only key so far, holding everything the
 * portfolio needs that isn't copy or CV content.
 */
export const setting = pgTable("setting", {
	key: text("key").primaryKey(),
	value: jsonb("value").notNull(),
	updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

/**
 * Portfolio case studies. `live` and `sortIndex` are columns rather than part
 * of the blob because the public feed filters and orders by them; everything
 * the editor writes is in `content`.
 */
export const project = pgTable(
	"project",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("userId")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		live: boolean("live").notNull().default(false),
		sortIndex: integer("sortIndex").notNull().default(0),
		content: jsonb("content").$type<ProjectContent>().notNull(),
		createdAt: timestamp("createdAt").notNull().defaultNow(),
		updatedAt: timestamp("updatedAt").notNull().defaultNow(),
	},
	(t) => [index("project_user_idx").on(t.userId, t.sortIndex)],
);

/**
 * The career library — the jobs, degrees, skills and references a CV is
 * assembled from, written once in every language and picked into whichever
 * documents should mention them.
 *
 * `kind` is a column because the picker queries one kind at a time; the entry
 * itself is a blob validated by the schema for that kind, so the same
 * no-migration bargain as `document.content` applies.
 */
export const libraryEntry = pgTable(
	"library_entry",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("userId")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		kind: text("kind").$type<LibraryKind>().notNull(),
		sortIndex: integer("sortIndex").notNull().default(0),
		content: jsonb("content").$type<LibraryContent>().notNull(),
		createdAt: timestamp("createdAt").notNull().defaultNow(),
		updatedAt: timestamp("updatedAt").notNull().defaultNow(),
	},
	(t) => [index("library_user_idx").on(t.userId, t.kind, t.sortIndex)],
);
