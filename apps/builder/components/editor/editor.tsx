"use client";

import { ArrowLeft, Check, CloudOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CoverLetterEditor } from "~/components/editor/cover-letter-editor";
import { ResumeEditor } from "~/components/editor/resume-editor";
import { PreviewPanel } from "~/components/pdf/preview-panel";
import { ThemeToggle } from "~/components/theme-toggle";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { TooltipProvider } from "~/components/ui/tooltip";
import type {
	DocumentSummary,
	StoredDocument,
} from "~/data/routes/documents.router";
import { useRenameDocument } from "~/hooks/useDocuments";
import { useEditorDocument, useSaveState } from "~/hooks/useEditor";

const SaveIndicator = () => {
	const state = useSaveState();

	if (state === "saving" || state === "dirty") {
		return (
			<span className="flex items-center gap-1.5 text-muted-foreground text-xs">
				<Loader2 className="size-3 animate-spin" />
				Saving
			</span>
		);
	}

	if (state === "error") {
		return (
			<span className="flex items-center gap-1.5 text-destructive text-xs">
				<CloudOff className="size-3" />
				Not saved
			</span>
		);
	}

	if (state === "saved") {
		return (
			<span className="flex items-center gap-1.5 text-muted-foreground text-xs">
				<Check className="size-3" />
				Saved
			</span>
		);
	}

	return null;
};

/**
 * The editor is seeded from the server render — there is no second fetch on
 * mount — and from then on the Jotai atom is the single source of truth for
 * both the form and the PDF preview.
 */
export const Editor = ({
	document,
	resumes,
}: {
	document: StoredDocument;
	resumes: DocumentSummary[];
}) => {
	const rename = useRenameDocument(document.id);
	const [title, setTitle] = useState(document.title);

	useEditorDocument(document.id, document.content);

	return (
		<TooltipProvider delayDuration={400}>
			<div className="flex h-dvh flex-col">
				<header className="flex items-center gap-3 border-b px-4 py-2">
					<Button asChild size="icon" variant="ghost" aria-label="Back">
						<Link href="/">
							<ArrowLeft className="size-4" />
						</Link>
					</Button>

					<Input
						value={title}
						aria-label="Document title"
						className="h-8 max-w-sm border-transparent bg-transparent font-medium shadow-none hover:border-input focus-visible:border-input"
						onChange={(event) => setTitle(event.target.value)}
						onBlur={() => {
							if (title.trim() && title !== document.title)
								rename.mutate(title);
						}}
					/>

					<div className="ml-auto flex items-center gap-2">
						<SaveIndicator />
						<ThemeToggle />
					</div>
				</header>

				<div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
					<div className="min-h-0 overflow-y-auto p-4">
						{document.kind === "resume" ? (
							<ResumeEditor />
						) : (
							<CoverLetterEditor resumes={resumes} />
						)}
					</div>

					<div className="hidden min-h-0 border-l lg:block">
						<PreviewPanel kind={document.kind} title={title} />
					</div>
				</div>
			</div>
		</TooltipProvider>
	);
};
