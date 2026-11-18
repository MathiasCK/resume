import { parseContent, type ResumeContent } from "@resume/schemas";
import { streamText } from "ai";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import {
	aiConfigured,
	COVER_LETTER_INSTRUCTIONS,
	MODEL,
	resumeToPrompt,
} from "~/lib/ai";
import { auth } from "~/lib/auth";
import { db } from "~/lib/db";
import { document } from "~/lib/db/schema";

export const maxDuration = 120;

/**
 * Streams a cover letter body grounded in one of the user's own CVs. The CV is
 * read server-side from its id, so the client can't smuggle in a document that
 * isn't theirs.
 */
export const POST = async (request: Request) => {
	const session = await auth.api.getSession({ headers: await headers() });

	if (!session) return new Response("Unauthorized", { status: 401 });

	if (!aiConfigured()) {
		return new Response("AI is not configured — set AI_GATEWAY_API_KEY.", {
			status: 501,
		});
	}

	const { jobAd, resumeId, company } = (await request.json()) as {
		jobAd?: string;
		resumeId?: string;
		company?: string;
	};

	if (!jobAd?.trim()) {
		return new Response("Paste the job ad first.", { status: 400 });
	}

	let background = "";

	if (resumeId) {
		const [row] = await db
			.select()
			.from(document)
			.where(
				and(eq(document.id, resumeId), eq(document.userId, session.user.id)),
			);

		if (row?.kind === "resume") {
			background = resumeToPrompt(
				parseContent("resume", row.content) as ResumeContent,
			);
		}
	}

	const result = streamText({
		model: MODEL,
		instructions: COVER_LETTER_INSTRUCTIONS,
		prompt: [
			company && `Company: ${company}`,
			"Job ad:",
			jobAd,
			background && "\nThe applicant's CV:",
			background,
		]
			.filter(Boolean)
			.join("\n"),
	});

	return result.toTextStreamResponse();
};
