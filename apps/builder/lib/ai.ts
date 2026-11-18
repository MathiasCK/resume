import "server-only";

import type { ResumeContent } from "@resume/schemas";
import { formatRange } from "@resume/utils";
import { env } from "~/lib/env";

/**
 * Plain `provider/model` strings route through the Vercel AI Gateway — no
 * provider package needed. Override with `AI_GATEWAY_MODEL` to switch models
 * without touching code; the id must exist in `/v1/models`.
 */
export const MODEL = env.AI_GATEWAY_MODEL;

/** On Vercel the OIDC token stands in for an explicit gateway key. */
export const aiConfigured = () =>
	Boolean(env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN);

const HONESTY =
	"Never invent facts, employers, dates, metrics or technologies that are not in the input. If the input is thin, keep it short rather than padding it.";

export const REWRITE_INSTRUCTIONS: Record<string, string> = {
	bullet: `You rewrite a single CV bullet point. Return one line: a strong past-tense action verb first, the work, then the outcome. Keep it under 25 words. No leading bullet character, no quotes, no commentary. ${HONESTY}`,
	summary: `You rewrite the professional summary at the top of a CV. Return 2-3 sentences, third-person-implied (no "I"), concrete about the person's field and strengths. No headings, no quotes, no commentary. ${HONESTY}`,
	paragraph: `You rewrite one paragraph of a cover letter. Keep the author's intent and tone, make it specific and direct, and keep it to 2-4 sentences. Return the paragraph only — no quotes, no commentary. ${HONESTY}`,
};

export const COVER_LETTER_INSTRUCTIONS = `You draft the body of a cover letter.

Rules:
- Return 3-4 paragraphs separated by a single blank line. No greeting, no sign-off, no subject line — those are added by the template.
- Open with why this specific role and company, not a biography.
- Use concrete evidence drawn only from the CV provided.
- Plain, confident, human. No "I am writing to apply", no superlatives, no filler.
- ${HONESTY}`;

/** A compact text rendering of a CV, used as grounding for the letter. */
export const resumeToPrompt = (content: ResumeContent) => {
	const { profile } = content;

	const lines = [
		`Name: ${[profile.firstName, profile.lastName].filter(Boolean).join(" ")}`,
		profile.headline && `Title: ${profile.headline}`,
		profile.location && `Location: ${profile.location}`,
		profile.summary && `Summary: ${profile.summary}`,
	].filter(Boolean);

	if (content.experience.length) {
		lines.push("", "Experience:");

		for (const entry of content.experience) {
			lines.push(
				`- ${entry.role} at ${entry.company} (${formatRange(entry.startDate, entry.endDate, entry.current)})`,
				...entry.bullets.filter(Boolean).map((bullet) => `  · ${bullet}`),
			);
		}
	}

	if (content.education.length) {
		lines.push("", "Education:");

		for (const entry of content.education) {
			lines.push(`- ${entry.degree}, ${entry.school}`);
		}
	}

	if (content.skills.length) {
		lines.push(
			"",
			`Skills: ${content.skills
				.map((group) => `${group.name}: ${group.items.join(", ")}`)
				.join(" | ")}`,
		);
	}

	return lines.join("\n");
};
