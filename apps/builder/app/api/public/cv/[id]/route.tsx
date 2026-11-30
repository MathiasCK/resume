import { tryCatch } from "@mckio/utils";
import { renderToBuffer } from "@react-pdf/renderer";
import { ResumeDocument, registerFonts } from "@resume/pdf";
import { parseContent, type ResumeContent } from "@resume/schemas";
import { slugify } from "@resume/utils";
import { eq } from "drizzle-orm";
import { db } from "~/lib/db";
import { document } from "~/lib/db/schema";
import { INTER_DATA_URLS } from "~/lib/pdf/inter-data";
import { resolveDocument } from "~/lib/resolve-document";

// `public/` is served from the CDN and is not on this function's disk, so
// Inter travels inlined in the bundle rather than as a path to read.
registerFonts(INTER_DATA_URLS);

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

	const stored = parseContent("resume", found.content) as ResumeContent;

	// Picked entries are references, so the downloaded PDF reflects the library
	// as it stands now — not as it stood when the CV was assembled.
	const content = (await resolveDocument(
		"resume",
		stored,
		stored.locale,
	)) as ResumeContent;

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
