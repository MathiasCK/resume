import { generateText } from "ai";
import { headers } from "next/headers";
import { aiConfigured, MODEL, REWRITE_INSTRUCTIONS } from "~/lib/ai";
import { auth } from "~/lib/auth";

export const maxDuration = 60;

/**
 * Short, one-shot rewrites. Not behind `/api/srpc`, so — like every route
 * handler here — it authenticates itself.
 */
export const POST = async (request: Request) => {
	const session = await auth.api.getSession({ headers: await headers() });

	if (!session) return new Response("Unauthorized", { status: 401 });

	if (!aiConfigured()) {
		return Response.json(
			{ error: "AI is not configured — set AI_GATEWAY_API_KEY." },
			{ status: 501 },
		);
	}

	const { text, mode } = (await request.json()) as {
		text?: string;
		mode?: string;
	};

	const instructions = REWRITE_INSTRUCTIONS[mode ?? "bullet"];

	if (!text?.trim() || !instructions) {
		return Response.json({ error: "Nothing to rewrite." }, { status: 400 });
	}

	const result = await generateText({
		model: MODEL,
		instructions,
		prompt: text,
	});

	return Response.json({ text: result.text.trim() });
};
