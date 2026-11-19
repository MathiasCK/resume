import type { Locale } from "@resume/i18n";
import type { ResumeContent } from "@resume/schemas";
import { resume as en } from "~/data/resume/en";
import { resume as no } from "~/data/resume/no";

const RESUMES: Record<Locale, ResumeContent> = { en, no };

/** The CV behind the page and the PDF, in the language being read. */
export const resumeFor = (locale: Locale) => RESUMES[locale];

export const CV_SLUGS = ["full", "one-page"] as const;

export type CvSlug = (typeof CV_SLUGS)[number];

export const isCvSlug = (value: string): value is CvSlug =>
	(CV_SLUGS as readonly string[]).includes(value);

/**
 * A variant is only ever a transform of the locale's document, so there is no
 * second copy of the content to keep in sync — and adding a language gives
 * every variant for free.
 */
export const cvVariant = (locale: Locale, slug: CvSlug): ResumeContent => {
	const base = resumeFor(locale);

	if (slug === "full") return base;

	return {
		...base,
		// Three, not two: the second entry is a side project, so stopping at two
		// would drop the previous employer from a CV meant to stand on its own.
		experience: base.experience.slice(0, 3).map((entry) => ({
			...entry,
			bullets: entry.bullets.slice(0, 2),
		})),
		education: base.education.slice(0, 1),
		references: [],
		referencesOnRequest: false,
		// Links and references are what the page in front of them is for.
		sectionOrder: base.sectionOrder.filter(
			(section) => section !== "references" && section !== "links",
		),
	};
};
