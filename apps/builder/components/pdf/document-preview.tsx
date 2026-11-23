"use client";

import { usePDF } from "@react-pdf/renderer";
import {
	CoverLetterDocument,
	ResumeDocument,
	registerFonts,
} from "@resume/pdf";
import type {
	CoverLetterContent,
	DocumentContent,
	DocumentKind,
	ResumeContent,
} from "@resume/schemas";
import { Button } from "@resume/ui/button";
import { slugify } from "@resume/utils";
import { Download, Loader2 } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { useDebounced } from "~/hooks/useDebounced";
import { PREVIEW_DELAY } from "~/lib/constants";

// In the browser the TTFs come off the CDN like any other public asset.
registerFonts();

type Props = {
	kind: DocumentKind;
	title: string;
	content: DocumentContent;
};

/**
 * The preview and the download are the same artefact: one react-pdf render,
 * shown in an iframe and handed to the browser as a blob. There is no second
 * HTML template that could drift from the PDF.
 */
export const DocumentPreview = ({ kind, title, content }: Props) => {
	const debounced = useDebounced(content, PREVIEW_DELAY);

	const element = useMemo(
		() =>
			kind === "resume" ? (
				<ResumeDocument content={debounced as ResumeContent} />
			) : (
				<CoverLetterDocument content={debounced as CoverLetterContent} />
			),
		[kind, debounced],
	);

	const [instance, update] = usePDF({ document: element });

	useEffect(() => {
		update(element);
	}, [element, update]);

	// Keep the last rendered document on screen while the next one is building,
	// otherwise the iframe blanks out on every keystroke.
	const lastUrl = useRef<string | null>(null);

	if (instance.url) lastUrl.current = instance.url;

	const url = instance.url ?? lastUrl.current;

	return (
		<div className="flex h-full flex-col">
			<div className="flex items-center justify-between gap-2 border-b px-4 py-2">
				<div className="flex items-center gap-2 text-muted-foreground text-xs">
					{instance.loading ? (
						<>
							<Loader2 className="size-3 animate-spin" />
							Rendering
						</>
					) : (
						<span>A4 · {kind === "resume" ? "CV" : "Cover letter"}</span>
					)}
				</div>

				<Button asChild size="sm" disabled={!url}>
					<a href={url ?? "#"} download={`${slugify(title)}.pdf`}>
						<Download className="size-4" />
						Download PDF
					</a>
				</Button>
			</div>

			<div className="flex-1 overflow-hidden bg-muted/40">
				{instance.error ? (
					<p className="p-6 text-destructive text-sm">
						Could not render the PDF: {instance.error}
					</p>
				) : url ? (
					<iframe
						key={kind}
						src={`${url}#toolbar=0&navpanes=0&view=FitH`}
						title="Document preview"
						className="size-full border-0"
					/>
				) : null}
			</div>
		</div>
	);
};
