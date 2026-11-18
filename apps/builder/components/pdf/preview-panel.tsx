"use client";

import type { DocumentKind } from "@resume/schemas";
import { Skeleton } from "@resume/ui/skeleton";
import dynamic from "next/dynamic";
import { useEditorContent } from "~/hooks/useEditor";

// react-pdf is browser-only (pdfkit + a custom reconciler), so it must stay
// out of the server bundle entirely.
const DocumentPreview = dynamic(
	() =>
		import("~/components/pdf/document-preview").then((m) => m.DocumentPreview),
	{
		ssr: false,
		loading: () => <Skeleton className="size-full rounded-none" />,
	},
);

export const PreviewPanel = ({
	kind,
	title,
}: {
	kind: DocumentKind;
	title: string;
}) => {
	const content = useEditorContent();

	if (!content) return <Skeleton className="size-full rounded-none" />;

	return <DocumentPreview kind={kind} title={title} content={content} />;
};
