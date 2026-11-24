"use client";

import { DOCUMENT_KINDS, type DocumentKind } from "@resume/schemas";
import { Card, CardContent } from "@resume/ui/card";
import { cn } from "@resume/utils";
import { FileText, Mail } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DocumentActions } from "~/components/document-actions";
import type { DocumentSummary } from "~/data/routes/documents.router";

type Filter = "all" | DocumentKind;

const FILTERS: { value: Filter; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "resume", label: "CVs" },
	{ value: "cover-letter", label: "Cover letters" },
];

const KIND_LABELS: Record<DocumentKind, string> = {
	resume: "CV",
	"cover-letter": "Cover letter",
};

/** Rendered on the client, so it's the reader's clock rather than the server's. */
const relative = (date: Date) => {
	const minutes = Math.round((Date.now() - date.getTime()) / 60_000);

	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;
	if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;

	return date.toLocaleDateString();
};

/**
 * The library is small and already fetched in full, so filtering happens here
 * rather than as a query or a search param — instant, and it keeps the page
 * prerenderable instead of making it dynamic to read `?kind=`.
 */
export const DocumentsList = ({
	documents,
}: {
	documents: DocumentSummary[];
}) => {
	const [filter, setFilter] = useState<Filter>("all");

	const counts = useMemo(() => {
		const byKind = Object.fromEntries(
			DOCUMENT_KINDS.map((kind) => [kind, 0]),
		) as Record<DocumentKind, number>;

		for (const item of documents) byKind[item.kind] += 1;

		return { all: documents.length, ...byKind };
	}, [documents]);

	const visible =
		filter === "all"
			? documents
			: documents.filter((item) => item.kind === filter);

	return (
		<div className="grid gap-4">
			{/* A fieldset rather than `role="group"`: same grouping, native element. */}
			<fieldset
				aria-label="Filter documents"
				className="inline-flex h-9 w-fit items-center gap-1 rounded-lg bg-muted p-1"
			>
				{FILTERS.map(({ value, label }) => (
					<button
						key={value}
						type="button"
						aria-pressed={filter === value}
						onClick={() => setFilter(value)}
						className={cn(
							"inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-medium text-foreground/60 text-sm transition-all hover:text-foreground",
							filter === value && "bg-background text-foreground shadow-sm",
						)}
					>
						{label}
						<span className="text-muted-foreground text-xs tabular-nums">
							{counts[value]}
						</span>
					</button>
				))}
			</fieldset>

			{visible.length ? (
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{visible.map((item) => (
						<Card key={item.id} className="group relative py-4">
							<CardContent className="flex items-start gap-3">
								<div className="rounded-md border bg-muted/50 p-2">
									{item.kind === "resume" ? (
										<FileText className="size-4" />
									) : (
										<Mail className="size-4" />
									)}
								</div>

								<div className="min-w-0 flex-1">
									<Link
										href={`/editor/${item.id}`}
										className="truncate font-medium text-sm after:absolute after:inset-0 hover:underline"
									>
										{item.title}
									</Link>
									<p className="mt-0.5 text-muted-foreground text-xs">
										{KIND_LABELS[item.kind]} · edited {relative(item.updatedAt)}
									</p>
								</div>

								<DocumentActions id={item.id} />
							</CardContent>
						</Card>
					))}
				</div>
			) : (
				// Deliberately quieter than the page's own empty state: there *are*
				// documents, just none of this kind.
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
					No {filter === "resume" ? "CVs" : "cover letters"} yet.
				</p>
			)}
		</div>
	);
};
