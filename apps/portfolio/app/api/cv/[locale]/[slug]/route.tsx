import { renderToBuffer } from "@react-pdf/renderer";
import { isLocale } from "@resume/i18n";
import { ResumeDocument } from "@resume/pdf";
import { slugify, tryCatch } from "@resume/utils";
import { cvVariant, isCvSlug } from "~/data/resume";

/**
 * Renders the chosen CV variant, in the chosen language, with the same template
 * the builder app previews — so the file someone downloads here is never a
 * stale export. Outside the locale-prefixed pages, hence the explicit segment.
 */
export const GET = async (
	_request: Request,
	{ params }: RouteContext<"/api/cv/[locale]/[slug]">,
) => {
	const { locale, slug } = await params;

	if (!isLocale(locale) || !isCvSlug(slug)) {
		return new Response("Not found", { status: 404 });
	}

	const content = cvVariant(locale, slug);
	const [pdf, error] = await tryCatch(
		renderToBuffer(<ResumeDocument content={content} locale={locale} />),
	);

	if (error) {
		console.error("Failed to render CV", { locale, slug, error });

		return new Response("Could not render the CV", { status: 500 });
	}

	const { profile } = content;
	const name = slugify(
		[profile.firstName, profile.lastName, "cv", slug, locale].join(" "),
	);

	return new Response(new Uint8Array(pdf), {
		headers: {
			"Content-Type": "application/pdf",
			"Content-Disposition": `attachment; filename="${name}.pdf"`,
			"Cache-Control": "public, max-age=0, s-maxage=3600",
		},
	});
};
