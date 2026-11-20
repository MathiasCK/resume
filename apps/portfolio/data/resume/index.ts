import type { Locale } from "@resume/i18n";
import type { ResumeContent } from "@resume/schemas";
import { resume as en } from "~/data/resume/en";
import { resume as no } from "~/data/resume/no";

const RESUMES: Record<Locale, ResumeContent> = { en, no };

/** The CV behind the page content, in the language being read. */
export const resumeFor = (locale: Locale) => RESUMES[locale];
