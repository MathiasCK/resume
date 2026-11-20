import { renderToBuffer } from "@react-pdf/renderer";
import { ResumeDocument } from "@resume/pdf";
import { parseContent, type ResumeContent } from "@resume/schemas";
import { slugify, tryCatch } from "@resume/utils";
import { eq } from "drizzle-orm";
import { db } from "~/lib/db";
import { document } from "~/lib/db/schema";

/**
 * Renders one CV as a PDF for anyone holding its id — this is what the
 * portfolio's download button points at, so it deliberately has no session
 * check. Security is the unguessable UUID, the same bargain the photo blobs
 * make; cover letters are never served here, only documents of kind `resume`.
 */
export const GET = async (
	_request: Request,
	{ params }: RouteContext<"/api/public/cv/[id]">,
) => {
	const { id } = await params;

	const [row, lookupError] = await tryCatch(
		db.select().from(document).where(eq(document.id, id)),
	);

	const found = row?.[0];

	if (lookupError || !found || found.kind !== "resume") {
		return new Response("Not found", { status: 404 });
	}

	const content = parseContent("resume", found.content) as ResumeContent;

	const [pdf, renderError] = await tryCatch(
		renderToBuffer(<ResumeDocument content={content} />),
	);

	if (renderError) {
		console.error("Failed to render the public CV", { id, renderError });

		return new Response("Could not render the CV", { status: 500 });
	}

	const { profile } = content;
	const name = slugify([profile.firstName, profile.lastName, "cv"].join(" "));

	return new Response(new Uint8Array(pdf), {
		headers: {
			"Content-Type": "application/pdf",
			"Content-Disposition": `attachment; filename="${name}.pdf"`,
			// Short shared cache: the CV changes when he edits it, not per request.
			"Cache-Control": "public, max-age=0, s-maxage=300",
		},
	});
};
