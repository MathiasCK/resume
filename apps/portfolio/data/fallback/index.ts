import type { Locale } from "@resume/i18n";
import {
	emptySite,
	type PublicContent,
	publicContentSchema,
	type SiteSettings,
} from "@resume/schemas";
import { resume as resumeEn } from "~/data/fallback/resume.en";
import { resume as resumeNo } from "~/data/fallback/resume.no";
import en from "~/messages/en.json";
import no from "~/messages/no.json";

const MESSAGES: Record<Locale, Record<string, unknown>> = { en, no };
const RESUMES = { en: resumeEn, no: resumeNo };

/**
 * What the site renders when the CMS can't be reached — the content as it was
 * when this build was cut. Not a placeholder: it's the real page, so a builder
 * that is down costs freshness rather than the site.
 *
 * It is also what a new environment serves before anything has been seeded,
 * which is what lets `bun run seed-cms` import from here instead of from a
 * separate fixture that would immediately drift.
 */
export const fallbackFor = (
	locale: Locale,
): PublicContent & { site: SiteSettings } => {
	const resume = RESUMES[locale];

	const content = publicContentSchema.parse({
		locale,
		// The same four lists the library would supply, taken off the CV that
		// shipped with the build.
		experience: resume.experience,
		education: resume.education,
		skills: resume.skills,
		languages: resume.languages,
		hobbies: resume.hobbies,
		links: resume.links,
		messages: MESSAGES[locale],
		site: {
			...emptySite(),
			profile: {
				firstName: resume.profile.firstName,
				lastName: resume.profile.lastName,
				email: resume.profile.email,
				location: { en: resume.profile.location, no: resume.profile.location },
			},
		},
		projects: [],
		cvUrl: null,
	});

	// Always populated above; the schema only allows null for the live payload,
	// where it means "nothing has been saved in the CMS yet".
	return { ...content, site: content.site ?? emptySite() };
};
