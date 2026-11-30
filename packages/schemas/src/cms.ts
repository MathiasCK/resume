import { defaultLocale, LOCALES, type Locale } from "@resume/i18n";
import { newId } from "@resume/utils";
import { z } from "zod";
import type {
	Education,
	Experience,
	Language,
	Link,
	Reference,
	ResumeSection,
	SkillGroup,
} from "./documents";
import {
	educationSchema,
	experienceSchema,
	type Hobby,
	hobbySchema,
	languageSchema,
	linkSchema,
	type ResumeContent,
	skillGroupSchema,
} from "./documents";

/* -------------------------------------------------------------------------- */
/*                                 Localised                                  */
/* -------------------------------------------------------------------------- */

/**
 * A field written once per language. Spelled out rather than built from
 * `LOCALES` so zod can infer it, with a `satisfies` to make adding a locale a
 * compile error here instead of a silently missing translation.
 */
const localizedShape = {
	en: z.string().default(""),
	no: z.string().default(""),
} satisfies Record<Locale, z.ZodType<string>>;

export const localizedSchema = z.object(localizedShape).prefault({} as never);

export type Localized = z.infer<typeof localizedSchema>;

/** The text in the language being read, falling back to the default locale. */
export const pickLocale = (value: Localized, locale: Locale) =>
	value[locale] || value[defaultLocale];

export const emptyLocalized = (): Localized =>
	Object.fromEntries(LOCALES.map((locale) => [locale, ""])) as Localized;

/* -------------------------------------------------------------------------- */
/*                               Site settings                                */
/* -------------------------------------------------------------------------- */

/**
 * Who the site is about. This lives in the CMS rather than being read off a
 * CV, because the CV is downstream: documents are assembled *from* this data,
 * so a tailored application can never change the name on the website.
 *
 * Only the handful of fields the page actually shows. Everything else a CV
 * carries — summary, photo, website, accent — stays on the document.
 */
export const portfolioProfileSchema = z.object({
	firstName: z.string().default(""),
	lastName: z.string().default(""),
	email: z.string().default(""),
	location: localizedSchema,
});

export type PortfolioProfile = z.infer<typeof portfolioProfileSchema>;

export const siteSettingsSchema = z.object({
	profile: portfolioProfileSchema.prefault({} as never),
	/**
	 * Which CV document each language hands out for download — a `document.id`,
	 * or an empty string to fall back to the default locale's. This is *only*
	 * the download: the page itself is rendered from the library.
	 */
	publishedCv: z.object(localizedShape).prefault({} as never),
	/** Drives the pulsing dot and the availability line in the hero. */
	available: z.boolean().default(true),
	/**
	 * Hobbies are the one thing a CV wants and a portfolio usually doesn't, so
	 * they're the one section with a switch: the library holds them either way,
	 * and this decides whether the site says so. Off unless asked for.
	 */
	showHobbies: z.boolean().default(false),
	/** Overrides `profile.email` in the contact footer when set. */
	contactEmail: z.string().default(""),
	ogImageUrl: z.string().default(""),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const emptySite = (): SiteSettings => siteSettingsSchema.parse({});

/** The document id a language publishes, or the default locale's as a fallback. */
export const publishedCvId = (site: SiteSettings, locale: Locale) =>
	site.publishedCv[locale] || site.publishedCv[defaultLocale] || null;

/* -------------------------------------------------------------------------- */
/*                                  Projects                                  */
/* -------------------------------------------------------------------------- */

/**
 * What a project link points at. Only `other` needs a label typed — the rest
 * name themselves, so the common case is pasting a URL and nothing else.
 */
export const PROJECT_LINK_KINDS = [
	"website",
	"repo",
	"article",
	"other",
] as const;

export const projectLinkKindSchema = z.enum(PROJECT_LINK_KINDS);

export type ProjectLinkKind = z.infer<typeof projectLinkKindSchema>;

export const PROJECT_LINK_LABELS: Record<ProjectLinkKind, string> = {
	website: "Live site",
	repo: "GitHub",
	article: "Write-up",
	other: "Link",
};

export const projectLinkSchema = z.object({
	id: z.string().default(() => newId()),
	kind: projectLinkKindSchema.default("website"),
	/** Overrides the kind's own name; blank means use it. */
	label: z.string().default(""),
	url: z.string().default(""),
});

export type ProjectLink = z.infer<typeof projectLinkSchema>;

export const emptyProjectLink = (
	kind: ProjectLinkKind = "website",
): ProjectLink => projectLinkSchema.parse({ kind });

export const projectLinkLabel = (link: ProjectLink) =>
	link.label || PROJECT_LINK_LABELS[link.kind];

/**
 * Projects used to carry a single `url`. Rows written before links existed
 * still hold it, so it's folded into the list on read and written back in the
 * new shape on the next save — no migration, no re-entering a link by hand.
 */
const withLegacyUrl = (raw: unknown) => {
	if (typeof raw !== "object" || raw === null) return raw;

	const { url, ...rest } = raw as { url?: unknown; links?: unknown };

	if (typeof url !== "string" || !url) return rest;
	if (Array.isArray(rest.links) && rest.links.length > 0) return rest;

	return { ...rest, links: [{ kind: "website", url }] };
};

/** The editable body of a project — the per-row columns live on the table. */
export const projectContentSchema = z.preprocess(
	withLegacyUrl,
	z.object({
		title: localizedSchema,
		blurb: localizedSchema,
		role: localizedSchema,
		year: z.string().default(""),
		links: z.array(projectLinkSchema).default([]),
		imageUrl: z.string().default(""),
		stack: z.array(z.string()).default([]),
	}),
);

export type ProjectContent = z.infer<typeof projectContentSchema>;

export const emptyProject = (): ProjectContent =>
	projectContentSchema.parse({});

/** One project flattened into the language being read. */
export const resolvedProjectSchema = z.object({
	id: z.string(),
	title: z.string(),
	blurb: z.string(),
	role: z.string(),
	year: z.string(),
	links: z.array(projectLinkSchema),
	imageUrl: z.string(),
	stack: z.array(z.string()),
});

export type ResolvedProject = z.infer<typeof resolvedProjectSchema>;

export const resolveProject = (
	id: string,
	content: ProjectContent,
	locale: Locale,
): ResolvedProject => ({
	id,
	title: pickLocale(content.title, locale),
	blurb: pickLocale(content.blurb, locale),
	role: pickLocale(content.role, locale),
	year: content.year,
	// Only the ones actually filled in — a half-typed link shouldn't reach the
	// site as an empty pill.
	links: content.links.filter((link) => link.url),
	imageUrl: content.imageUrl,
	stack: content.stack,
});

/* -------------------------------------------------------------------------- */
/*                               Public payload                               */
/* -------------------------------------------------------------------------- */

/**
 * What the builder serves at `/api/public/content/[locale]` and the portfolio
 * renders. Parsed on both ends: the builder can't ship a shape the site
 * doesn't understand, and the site can't be broken by a stale deployment.
 */
export const publicContentSchema = z.object({
	locale: z.enum(LOCALES),
	/**
	 * The career library, flattened into this language. This — not a CV — is
	 * what the page renders: documents are assembled *from* the library, so a
	 * CV tailored for one application can never change what the site says.
	 */
	experience: z.array(experienceSchema).default([]),
	education: z.array(educationSchema).default([]),
	skills: z.array(skillGroupSchema).default([]),
	languages: z.array(languageSchema).default([]),
	hobbies: z.array(hobbySchema).default([]),
	/** The links in the footer — the library's, same as a CV prints. */
	links: z.array(linkSchema).default([]),
	/** The message catalog, nested — merged over the site's bundled copy. */
	messages: z.record(z.string(), z.unknown()).default({}),
	/** Null until anything has been saved in the CMS — not "saved as empty". */
	site: siteSettingsSchema.nullable().default(null),
	projects: z.array(resolvedProjectSchema).default([]),
	/**
	 * Absolute URL of the CV document chosen for download in the CMS, or null
	 * when no document is published for this language.
	 */
	cvUrl: z.url().nullable().default(null),
});

export type PublicContent = z.infer<typeof publicContentSchema>;

/* -------------------------------------------------------------------------- */
/*                               Career library                               */
/* -------------------------------------------------------------------------- */

/**
 * The entries a CV is assembled from. A job you held is a fact about you, not
 * about one application — so it is written once, in both languages, and then
 * picked into whichever documents should mention it.
 *
 * The kinds mirror the resume's own list sections. Hobbies are a plain list on
 * a CV rather than entries, so they aren't here.
 */
export const LIBRARY_KINDS = [
	"experience",
	"education",
	"skill",
	"language",
	"hobby",
	"link",
	"reference",
] as const;

export const libraryKindSchema = z.enum(LIBRARY_KINDS);

export type LibraryKind = z.infer<typeof libraryKindSchema>;

/**
 * One entry, in every language, in the shape its resume section expects —
 * minus the `id`, which the document assigns on the way in so the same library
 * entry can appear in two documents without colliding.
 *
 * Dates and booleans are language-independent and stay flat; only the words
 * are localised.
 */
export const libraryExperienceSchema = z.object({
	role: localizedSchema,
	company: z.string().default(""),
	location: localizedSchema,
	startDate: z.string().default(""),
	endDate: z.string().default(""),
	current: z.boolean().default(false),
	/** Indexed by language so a bullet can be rewritten, not just translated. */
	bullets: z
		.object({
			en: z.array(z.string()).default([]),
			no: z.array(z.string()).default([]),
		})
		.prefault({} as never),
});

export const libraryEducationSchema = z.object({
	degree: localizedSchema,
	school: z.string().default(""),
	location: localizedSchema,
	startDate: z.string().default(""),
	endDate: z.string().default(""),
	current: z.boolean().default(false),
	description: localizedSchema,
});

export const librarySkillSchema = z.object({
	name: localizedSchema,
	/** The tools themselves are proper nouns — the same in either language. */
	items: z.array(z.string()).default([]),
});

export const libraryLanguageSchema = z.object({
	name: localizedSchema,
	level: localizedSchema,
});

export const libraryHobbySchema = z.object({
	name: localizedSchema,
});

export const libraryLinkSchema = z.object({
	label: z.string().default(""),
	url: z.string().default(""),
});

export const libraryReferenceSchema = z.object({
	name: z.string().default(""),
	role: localizedSchema,
	company: z.string().default(""),
	email: z.string().default(""),
	phone: z.string().default(""),
});

export const libraryContentSchema = z.discriminatedUnion("kind", [
	z.object({ kind: z.literal("experience"), value: libraryExperienceSchema }),
	z.object({ kind: z.literal("education"), value: libraryEducationSchema }),
	z.object({ kind: z.literal("skill"), value: librarySkillSchema }),
	z.object({ kind: z.literal("language"), value: libraryLanguageSchema }),
	z.object({ kind: z.literal("hobby"), value: libraryHobbySchema }),
	z.object({ kind: z.literal("link"), value: libraryLinkSchema }),
	z.object({ kind: z.literal("reference"), value: libraryReferenceSchema }),
]);

export type LibraryContent = z.infer<typeof libraryContentSchema>;
export type LibraryExperience = z.infer<typeof libraryExperienceSchema>;
export type LibraryEducation = z.infer<typeof libraryEducationSchema>;
export type LibrarySkill = z.infer<typeof librarySkillSchema>;
export type LibraryLanguage = z.infer<typeof libraryLanguageSchema>;
export type LibraryHobby = z.infer<typeof libraryHobbySchema>;
export type LibraryLink = z.infer<typeof libraryLinkSchema>;
export type LibraryReference = z.infer<typeof libraryReferenceSchema>;

/**
 * A blank entry of each kind. Built per call rather than cloned from a shared
 * constant so two new entries can never end up sharing a nested array.
 */
const BLANK: {
	[K in LibraryKind]: () => Extract<LibraryContent, { kind: K }>;
} = {
	experience: () => ({
		kind: "experience",
		value: libraryExperienceSchema.parse({}),
	}),
	education: () => ({
		kind: "education",
		value: libraryEducationSchema.parse({}),
	}),
	skill: () => ({ kind: "skill", value: librarySkillSchema.parse({}) }),
	language: () => ({
		kind: "language",
		value: libraryLanguageSchema.parse({}),
	}),
	hobby: () => ({ kind: "hobby", value: libraryHobbySchema.parse({}) }),
	link: () => ({ kind: "link", value: libraryLinkSchema.parse({}) }),
	reference: () => ({
		kind: "reference",
		value: libraryReferenceSchema.parse({}),
	}),
};

export const emptyLibraryEntry = <K extends LibraryKind>(kind: K) =>
	BLANK[kind]();

/** How an entry reads in the list — enough to tell two jobs apart. */
export const libraryLabel = (entry: LibraryContent, locale: Locale) => {
	switch (entry.kind) {
		case "experience":
			return [pickLocale(entry.value.role, locale), entry.value.company]
				.filter(Boolean)
				.join(" · ");
		case "education":
			return [pickLocale(entry.value.degree, locale), entry.value.school]
				.filter(Boolean)
				.join(" · ");
		case "skill":
			return pickLocale(entry.value.name, locale);
		case "language":
			return [
				pickLocale(entry.value.name, locale),
				pickLocale(entry.value.level, locale),
			]
				.filter(Boolean)
				.join(" · ");
		case "hobby":
			return pickLocale(entry.value.name, locale);
		case "link":
			return [entry.value.label, entry.value.url].filter(Boolean).join(" · ");
		case "reference":
			return [entry.value.name, entry.value.company]
				.filter(Boolean)
				.join(" · ");
	}
};

/* -------------------------------------------------------------------------- */
/*                           Library → document                               */
/* -------------------------------------------------------------------------- */

/**
 * Flattens a library entry into the language a document is written in, keeping
 * `sourceId` as the link back to it.
 *
 * What lands in the document is a **reference**, not a copy: the entry stays
 * read-only in the CV editor and is re-read from the library on every load
 * (see `withLibrary`), so correcting a role in the CMS corrects every CV that
 * quotes it. The flattened values travel along so a document still renders if
 * the library is ever unavailable.
 */
export const pickExperience = (
	sourceId: string,
	entry: LibraryExperience,
	locale: Locale,
): Experience => ({
	id: newId(),
	sourceId,
	role: pickLocale(entry.role, locale),
	company: entry.company,
	location: pickLocale(entry.location, locale),
	startDate: entry.startDate,
	endDate: entry.endDate,
	current: entry.current,
	bullets: entry.bullets[locale]?.length
		? [...entry.bullets[locale]]
		: [...(entry.bullets[defaultLocale] ?? [])],
});

export const pickEducation = (
	sourceId: string,
	entry: LibraryEducation,
	locale: Locale,
): Education => ({
	id: newId(),
	sourceId,
	degree: pickLocale(entry.degree, locale),
	school: entry.school,
	location: pickLocale(entry.location, locale),
	startDate: entry.startDate,
	endDate: entry.endDate,
	current: entry.current,
	description: pickLocale(entry.description, locale),
});

export const pickSkillGroup = (
	sourceId: string,
	entry: LibrarySkill,
	locale: Locale,
): SkillGroup => ({
	id: newId(),
	sourceId,
	name: pickLocale(entry.name, locale),
	items: [...entry.items],
});

export const pickLanguage = (
	sourceId: string,
	entry: LibraryLanguage,
	locale: Locale,
): Language => ({
	id: newId(),
	sourceId,
	name: pickLocale(entry.name, locale),
	level: pickLocale(entry.level, locale),
});

export const pickHobby = (
	sourceId: string,
	entry: LibraryHobby,
	locale: Locale,
): Hobby => ({
	id: newId(),
	sourceId,
	name: pickLocale(entry.name, locale),
});

export const pickLink = (sourceId: string, entry: LibraryLink): Link => ({
	id: newId(),
	sourceId,
	label: entry.label,
	url: entry.url,
});

export const pickReference = (
	sourceId: string,
	entry: LibraryReference,
	locale: Locale,
): Reference => ({
	id: newId(),
	sourceId,
	name: entry.name,
	role: pickLocale(entry.role, locale),
	company: entry.company,
	email: entry.email,
	phone: entry.phone,
});

/**
 * The whole library flattened into one language, grouped the way a page (or a
 * CV) wants to read it.
 *
 * Each item keeps the library row's own id rather than a fresh one — these are
 * being *read*, not picked into a document, so the id should be stable across
 * languages and across renders.
 */
export const resolveLibrary = (
	rows: readonly { id: string; content: LibraryContent }[],
	locale: Locale,
) => {
	const out = {
		experience: [] as Experience[],
		education: [] as Education[],
		skills: [] as SkillGroup[],
		languages: [] as Language[],
		hobbies: [] as Hobby[],
		links: [] as Link[],
		references: [] as Reference[],
	};

	for (const { id, content } of rows) {
		switch (content.kind) {
			case "experience":
				out.experience.push({
					...pickExperience(id, content.value, locale),
					id,
				});
				break;
			case "education":
				out.education.push({ ...pickEducation(id, content.value, locale), id });
				break;
			case "skill":
				out.skills.push({ ...pickSkillGroup(id, content.value, locale), id });
				break;
			case "language":
				out.languages.push({ ...pickLanguage(id, content.value, locale), id });
				break;
			case "hobby":
				out.hobbies.push({ ...pickHobby(id, content.value, locale), id });
				break;
			case "link":
				out.links.push({ ...pickLink(id, content.value), id });
				break;
			case "reference":
				out.references.push({
					...pickReference(id, content.value, locale),
					id,
				});
				break;
		}
	}

	return out;
};

/** Which resume section each library kind lands in. */
export const LIBRARY_TARGETS = {
	experience: "experience",
	education: "education",
	skill: "skills",
	language: "languages",
	hobby: "hobbies",
	link: "links",
	reference: "references",
} as const satisfies Record<LibraryKind, ResumeSection>;

/* -------------------------------------------------------------------------- */
/*                           Document ← library                               */
/* -------------------------------------------------------------------------- */

type ResolvedLibrary = ReturnType<typeof resolveLibrary>;

const refresh = <T extends { id: string; sourceId: string }>(
	items: T[],
	source: T[],
): T[] =>
	items.map((item) => {
		if (!item.sourceId) return item;

		const current = source.find((entry) => entry.id === item.sourceId);

		// A library entry that has since been deleted doesn't blank the CV: the
		// last known values stay, detached, and become editable again.
		if (!current) return { ...item, sourceId: "" };

		// The document keeps its own row id so drag order and React keys survive
		// a library edit; everything else comes from the library.
		return { ...current, id: item.id, sourceId: item.sourceId };
	});

/**
 * Re-reads every entry a document picked out of the library.
 *
 * Picked entries are references, not copies — they're read-only in the CV
 * editor, so a snapshot would be a dead end: wrong, and fixable nowhere. Only
 * entries typed directly into the document are the document's own, and those
 * are left exactly as they are.
 */
export const withLibrary = (
	content: ResumeContent,
	library: ResolvedLibrary,
): ResumeContent => ({
	...content,
	experience: refresh(content.experience, library.experience),
	education: refresh(content.education, library.education),
	skills: refresh(content.skills, library.skills),
	languages: refresh(content.languages, library.languages),
	hobbies: refresh(content.hobbies, library.hobbies),
	links: refresh(content.links, library.links),
	references: refresh(content.references, library.references),
});
