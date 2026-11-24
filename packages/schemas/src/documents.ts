import { LOCALES, type Locale } from "@resume/i18n";
import { newId } from "@resume/utils";
import { z } from "zod";
import { ACCENT_IDS } from "./accents";

export const DOCUMENT_KINDS = ["resume", "cover-letter"] as const;

export const documentKindSchema = z.enum(DOCUMENT_KINDS);

/** Shared by both templates, so a CV and its cover letter can match. */
export const accentSchema = z
	.enum(ACCENT_IDS as [string, ...string[]])
	.default("slate");

export type DocumentKind = z.infer<typeof documentKindSchema>;

/* -------------------------------------------------------------------------- */
/*                                   Resume                                   */
/* -------------------------------------------------------------------------- */

export const RESUME_SECTIONS = [
	"experience",
	"education",
	"skills",
	"languages",
	"links",
	"hobbies",
	"references",
] as const;

export const resumeSectionSchema = z.enum(RESUME_SECTIONS);

export type ResumeSection = z.infer<typeof resumeSectionSchema>;

export const profileSchema = z.object({
	firstName: z.string().default(""),
	lastName: z.string().default(""),
	headline: z.string().default(""),
	email: z.string().default(""),
	phone: z.string().default(""),
	location: z.string().default(""),
	website: z.string().default(""),
	summary: z.string().default(""),
	photoUrl: z.string().default(""),
});

/** An absent object still has to come back fully populated. */
const emptyObject = {} as never;

export const experienceSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	role: z.string().default(""),
	company: z.string().default(""),
	location: z.string().default(""),
	startDate: z.string().default(""),
	endDate: z.string().default(""),
	current: z.boolean().default(false),
	bullets: z.array(z.string()).default([]),
});

export const educationSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	degree: z.string().default(""),
	school: z.string().default(""),
	location: z.string().default(""),
	startDate: z.string().default(""),
	endDate: z.string().default(""),
	current: z.boolean().default(false),
	description: z.string().default(""),
});

export const skillGroupSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	name: z.string().default(""),
	items: z.array(z.string()).default([]),
});

export const languageSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	name: z.string().default(""),
	level: z.string().default(""),
});

export const linkSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	label: z.string().default(""),
	url: z.string().default(""),
});

export const hobbySchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	name: z.string().default(""),
});

export const referenceSchema = z.object({
	id: z.string(),
	/** The library entry this was picked from, if it was. */
	sourceId: z.string().default(""),
	name: z.string().default(""),
	role: z.string().default(""),
	company: z.string().default(""),
	email: z.string().default(""),
	phone: z.string().default(""),
});

export const resumeContentSchema = z.object({
	/**
	 * The language the document is written in. Not a translation switch — the
	 * body is already in one language — but what the template prints its own
	 * words in, and which side of a library entry is copied when one is picked.
	 */
	locale: z.enum(LOCALES).default("en"),
	profile: profileSchema.prefault(emptyObject),
	experience: z.array(experienceSchema).default([]),
	education: z.array(educationSchema).default([]),
	skills: z.array(skillGroupSchema).default([]),
	languages: z.array(languageSchema).default([]),
	links: z.array(linkSchema).default([]),
	accent: accentSchema,
	/**
	 * Entries like every other list, so a hobby can be picked out of the
	 * library. They still *print* as one line on the CV — that's the template's
	 * business, not the model's.
	 *
	 * Documents written before this was a list of entries hold plain strings;
	 * they're widened on read. The id is derived from the position rather than
	 * generated, because `parseContent` runs on every read and write and a
	 * fresh uuid each time would churn React keys and autosave forever.
	 */
	hobbies: z
		.array(z.union([z.string(), hobbySchema]))
		.default([])
		.transform((items) =>
			items.map((item, index) =>
				typeof item === "string"
					? { id: `hobby-${index}`, sourceId: "", name: item }
					: item,
			),
		),
	references: z.array(referenceSchema).default([]),
	/** Renders "References available on request" instead of the entries. */
	referencesOnRequest: z.boolean().default(false),
	/**
	 * Reconciled on every parse rather than trusted as stored: a document
	 * written before a section existed still has the old order, and `.default()`
	 * only fires when the key is missing entirely. Unknown ids (a section that
	 * was removed) are dropped, missing ones are appended.
	 */
	sectionOrder: z
		.array(z.string())
		.default([])
		.transform((order) => {
			const known = order.filter((id): id is ResumeSection =>
				RESUME_SECTIONS.includes(id as ResumeSection),
			);
			const seen = new Set(known);

			return [...known, ...RESUME_SECTIONS.filter((id) => !seen.has(id))];
		}),
});

export type Profile = z.infer<typeof profileSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Language = z.infer<typeof languageSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Hobby = z.infer<typeof hobbySchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type ResumeContent = z.infer<typeof resumeContentSchema>;

/* -------------------------------------------------------------------------- */
/*                                Cover letter                                */
/* -------------------------------------------------------------------------- */

export const coverLetterContentSchema = z.object({
	sender: z
		.object({
			fullName: z.string().default(""),
			headline: z.string().default(""),
			email: z.string().default(""),
			phone: z.string().default(""),
			location: z.string().default(""),
		})
		.prefault(emptyObject),
	recipient: z
		.object({
			name: z.string().default(""),
			company: z.string().default(""),
			address: z.string().default(""),
		})
		.prefault(emptyObject),
	date: z.string().default(""),
	subject: z.string().default(""),
	greeting: z.string().default(""),
	paragraphs: z.array(z.string()).default([]),
	accent: accentSchema,
	closing: z.string().default(""),
	signature: z.string().default(""),
});

export type CoverLetterContent = z.infer<typeof coverLetterContentSchema>;

/* -------------------------------------------------------------------------- */
/*                                  Document                                  */
/* -------------------------------------------------------------------------- */

export type DocumentContent = ResumeContent | CoverLetterContent;

/** Parses stored JSON against the schema for `kind`, filling in any gaps. */
export const parseContent = (kind: DocumentKind, content: unknown) =>
	kind === "resume"
		? resumeContentSchema.parse(content ?? {})
		: coverLetterContentSchema.parse(content ?? {});

export const isResume = (
	kind: DocumentKind,
	content: DocumentContent,
): content is ResumeContent => kind === "resume";

/* -------------------------------------------------------------------------- */
/*                                  Factories                                 */
/* -------------------------------------------------------------------------- */

export const emptyExperience = (): Experience => ({
	id: newId(),
	sourceId: "",
	role: "",
	company: "",
	location: "",
	startDate: "",
	endDate: "",
	current: false,
	bullets: [""],
});

export const emptyEducation = (): Education => ({
	id: newId(),
	sourceId: "",
	degree: "",
	school: "",
	location: "",
	startDate: "",
	endDate: "",
	current: false,
	description: "",
});

export const emptySkillGroup = (): SkillGroup => ({
	id: newId(),
	sourceId: "",
	name: "",
	items: [],
});

export const emptyLanguage = (): Language => ({
	id: newId(),
	sourceId: "",
	name: "",
	level: "",
});

export const emptyLink = (): Link => ({
	id: newId(),
	sourceId: "",
	label: "",
	url: "",
});

export const emptyHobby = (): Hobby => ({
	id: newId(),
	sourceId: "",
	name: "",
});

export const emptyReference = (): Reference => ({
	id: newId(),
	sourceId: "",
	name: "",
	role: "",
	company: "",
	email: "",
	phone: "",
});

export const emptyResume = (): ResumeContent => resumeContentSchema.parse({});

export const emptyCoverLetter = (): CoverLetterContent =>
	coverLetterContentSchema.parse({ paragraphs: ["", "", ""] });

export const emptyContent = (kind: DocumentKind): DocumentContent =>
	kind === "resume" ? emptyResume() : emptyCoverLetter();

export const SECTION_LABELS: Record<ResumeSection, string> = {
	experience: "Experience",
	education: "Education",
	skills: "Skills",
	languages: "Languages",
	links: "Links",
	hobbies: "Hobbies",
	references: "References",
};

const SECTION_LABELS_NO: Record<ResumeSection, string> = {
	experience: "Erfaring",
	education: "Utdanning",
	skills: "Ferdigheter",
	languages: "Språk",
	links: "Lenker",
	hobbies: "Interesser",
	references: "Referanser",
};

/** Section headings for a printed document. English unless asked otherwise. */
export const sectionLabels = (locale: Locale = "en") =>
	locale === "no" ? SECTION_LABELS_NO : SECTION_LABELS;

/**
 * The handful of words a template writes itself rather than reading off the
 * document — including which locale its dates should be formatted in.
 */
export const RESUME_TEXT: Record<
	Locale,
	{ present: string; referencesOnRequest: string; dateLocale: string }
> = {
	en: {
		present: "Present",
		referencesOnRequest: "References available on request.",
		dateLocale: "en-US",
	},
	no: {
		present: "Nå",
		referencesOnRequest: "Referanser oppgis på forespørsel.",
		dateLocale: "nb-NO",
	},
};
