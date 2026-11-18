import { FileText, Mail } from "lucide-react";
import Link from "next/link";
import { type PropsWithChildren, Suspense } from "react";
import { rpc } from "#rpc";
import { DocumentActions } from "~/components/document-actions";
import {
	NewDocumentButtons,
	NewResumeButton,
} from "~/components/new-document-buttons";
import { SignOutButton } from "~/components/sign-out-button";
import { ThemeToggle } from "~/components/theme-toggle";
import { Card, CardContent } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";

const relative = (date: Date) => {
	const minutes = Math.round((Date.now() - date.getTime()) / 60_000);

	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes} min ago`;
	if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`;

	return date.toLocaleDateString();
};

const Header = ({ children }: PropsWithChildren) => (
	<header className="mb-8 flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 className="font-semibold text-2xl tracking-tight">Documents</h1>
			<p className="text-muted-foreground text-sm">
				Every CV and cover letter you've written.
			</p>
		</div>
		<div className="flex items-center gap-2">{children}</div>
	</header>
);

export const DocumentsPageSkeleton = () => (
	<main className="mx-auto w-full max-w-5xl flex-1 p-6">
		<Header>
			<Skeleton className="h-9 w-64" />
		</Header>
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{[0, 1, 2].map((key) => (
				<Skeleton key={key} className="h-28" />
			))}
		</div>
	</main>
);

const UnsuspendedDocumentsPage = async () => {
	const documents = await rpc.documents.list();

	return (
		<main className="mx-auto w-full max-w-5xl flex-1 p-6">
			<Header>
				<NewDocumentButtons />
				<ThemeToggle />
				<SignOutButton />
			</Header>

			{documents.length ? (
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{documents.map((item) => (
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
										{item.kind === "resume" ? "CV" : "Cover letter"} · edited{" "}
										{relative(item.updatedAt)}
									</p>
								</div>

								<DocumentActions id={item.id} />
							</CardContent>
						</Card>
					))}
				</div>
			) : (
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
		</main>
	);
};

export const DocumentsPage: typeof UnsuspendedDocumentsPage = async () => (
	<Suspense fallback={<DocumentsPageSkeleton />}>
		<UnsuspendedDocumentsPage />
	</Suspense>
);
