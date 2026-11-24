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
import { resumeContentSchema } from "./documents";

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
/*                                  Sections                                  */
/* -------------------------------------------------------------------------- */

/**
 * The movable middle of the page. The hero and the contact footer are the
 * bookends and are never reordered or hidden, so they aren't listed.
 */
export const PORTFOLIO_SECTIONS = [
	"about",
	"experience",
	"skills",
	"background",
	"projects",
] as const;

export const portfolioSectionSchema = z.enum(PORTFOLIO_SECTIONS);

export type PortfolioSection = z.infer<typeof portfolioSectionSchema>;

export const sectionSettingSchema = z.object({
	id: portfolioSectionSchema,
	/** Off hides the section from the page entirely. */
	visible: z.boolean().default(true),
	/** Whether it also earns a link in the header nav. */
	inNav: z.boolean().default(true),
});

export type SectionSetting = z.infer<typeof sectionSettingSchema>;

const DEFAULT_SECTIONS: SectionSetting[] = PORTFOLIO_SECTIONS.map((id) => ({
	id,
	visible: id !== "projects",
	inNav: id !== "background",
}));

/* -------------------------------------------------------------------------- */
/*                               Site settings                                */
/* -------------------------------------------------------------------------- */

export const socialSchema = z.object({
	id: z.string(),
	label: z.string().default(""),
	url: z.string().default(""),
});

export type Social = z.infer<typeof socialSchema>;

export const siteSettingsSchema = z.object({
	/**
	 * Which builder document each language publishes — a `document.id`, or an
	 * empty string for "fall back to the default locale's". This is what makes
	 * the CV on the page and the CV behind the download button the same file.
	 */
	publishedCv: z.object(localizedShape).prefault({} as never),
	socials: z.array(socialSchema).default([]),
	/**
	 * Reconciled on every parse, exactly as `sectionOrder` is on a resume: a
	 * settings row written before a section existed still has the old list, so
	 * unknown ids are dropped and missing ones appended with their defaults.
	 */
	sections: z
		.array(sectionSettingSchema)
		.default([])
		.transform((sections) => {
			const known = sections.filter((section) =>
				PORTFOLIO_SECTIONS.includes(section.id),
			);
			const seen = new Set(known.map((section) => section.id));

			return [
				...known,
				...DEFAULT_SECTIONS.filter((section) => !seen.has(section.id)),
			];
		}),
	/** Drives the pulsing dot and the availability line in the hero. */
	available: z.boolean().default(true),
	/** Overrides the CV's email in the contact footer when set. */
	contactEmail: z.string().default(""),
	ogImageUrl: z.string().default(""),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const emptySite = (): SiteSettings => siteSettingsSchema.parse({});

export const emptySocial = (): Social => ({ id: newId(), label: "", url: "" });

/** The document id a language publishes, or the default locale's as a fallback. */
export const publishedCvId = (site: SiteSettings, locale: Locale) =>
	site.publishedCv[locale] || site.publishedCv[defaultLocale] || null;

/* -------------------------------------------------------------------------- */
/*                                  Projects                                  */
/* -------------------------------------------------------------------------- */

/** The editable body of a project — the per-row columns live on the table. */
export const projectContentSchema = z.object({
	title: localizedSchema,
	blurb: localizedSchema,
	role: localizedSchema,
	year: z.string().default(""),
	url: z.string().default(""),
	imageUrl: z.string().default(""),
	stack: z.array(z.string()).default([]),
});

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
	url: z.string(),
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
	url: content.url,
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
	/** The published CV, or null when nothing is published for this language. */
	resume: resumeContentSchema.nullable().default(null),
	/** The message catalog, nested — merged over the site's bundled copy. */
	messages: z.record(z.string(), z.unknown()).default({}),
	/** Null until anything has been saved in the CMS — not "saved as empty". */
	site: siteSettingsSchema.nullable().default(null),
	projects: z.array(resolvedProjectSchema).default([]),
	/** Absolute URL of the PDF render of `resume`, or null. */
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
	z.object({ kind: z.literal("link"), value: libraryLinkSchema }),
	z.object({ kind: z.literal("reference"), value: libraryReferenceSchema }),
]);

export type LibraryContent = z.infer<typeof libraryContentSchema>;
export type LibraryExperience = z.infer<typeof libraryExperienceSchema>;
export type LibraryEducation = z.infer<typeof libraryEducationSchema>;
export type LibrarySkill = z.infer<typeof librarySkillSchema>;
export type LibraryLanguage = z.infer<typeof libraryLanguageSchema>;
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
 * Copies a library entry into the document being edited, flattened to that
 * document's language and given a fresh id.
 *
 * A copy, not a reference. A CV written for one employer should be free to
 * trim a bullet or reword a title without that edit propagating to every other
 * document — `sourceId` is kept so the editor can still show where the entry
 * came from, and offer to pull a changed library entry back in.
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

/** Which resume section each library kind lands in. */
export const LIBRARY_TARGETS = {
	experience: "experience",
	education: "education",
	skill: "skills",
	language: "languages",
	link: "links",
	reference: "references",
} as const satisfies Record<LibraryKind, ResumeSection>;
