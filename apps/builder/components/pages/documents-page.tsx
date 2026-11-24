import { Card, CardContent } from "@resume/ui/card";
import { Skeleton } from "@resume/ui/skeleton";
import { FileText } from "lucide-react";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { DocumentsList } from "~/components/documents-list";
import {
	NewDocumentButtons,
	NewResumeButton,
} from "~/components/new-document-buttons";
import { PageShell } from "~/components/page-shell";

const TITLE = "Documents";
const DESCRIPTION = "Every CV and cover letter you've written.";

export const DocumentsPageSkeleton = () => (
	<PageShell
		title={TITLE}
		description={DESCRIPTION}
		actions={<Skeleton className="h-9 w-44" />}
	>
		<div className="grid gap-4">
			<Skeleton className="h-9 w-72 rounded-lg" />
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{[0, 1, 2].map((key) => (
					<Skeleton key={key} className="h-28" />
				))}
			</div>
		</div>
	</PageShell>
);

const UnsuspendedDocumentsPage = async () => {
	const documents = await rpc.documents.list();

	return (
		<PageShell
			title={TITLE}
			description={DESCRIPTION}
			actions={<NewDocumentButtons />}
		>
			{documents.length ? (
				<DocumentsList documents={documents} />
			) : (
				// Nothing at all, so no filter either — there is nothing to narrow.
				<Card className="border-dashed">
					<CardContent className="flex flex-col items-center gap-3 py-12 text-center">
						<FileText className="size-8 text-muted-foreground" />
						<div>
							<p className="font-medium">Nothing here yet</p>
							<p className="text-muted-foreground text-sm">
								Start a CV and the PDF builds itself as you type.
							</p>
						</div>
						<NewResumeButton />
					</CardContent>
				</Card>
			)}
		</PageShell>
	);
};

export const DocumentsPage: typeof UnsuspendedDocumentsPage = async () => (
	<Suspense fallback={<DocumentsPageSkeleton />}>
		<UnsuspendedDocumentsPage />
	</Suspense>
);
