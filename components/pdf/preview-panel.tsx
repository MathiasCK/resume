"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "~/components/ui/skeleton";
import { useEditorContent } from "~/hooks/useEditor";
import type { DocumentKind } from "~/lib/schemas";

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
