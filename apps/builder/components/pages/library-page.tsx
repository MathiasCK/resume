import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { LibraryEditor } from "~/components/cms/library-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Library";
const DESCRIPTION =
	"The jobs, degrees and skills your CVs are assembled from — written once, in both languages.";

export const LibraryPageSkeleton = () => (
	<PageShell title={TITLE} description={DESCRIPTION}>
		<div className="grid gap-5">
			<Skeleton className="h-9 w-96" />
			{[0, 1].map((key) => (
				<Skeleton key={key} className="h-80" />
			))}
		</div>
	</PageShell>
);

const UnsuspendedLibraryPage = async () => {
	const entries = await rpc.library.list({});

	return (
		<PageShell title={TITLE} description={DESCRIPTION}>
			<LibraryEditor entries={entries} />
		</PageShell>
	);
};

export const LibraryPage: typeof UnsuspendedLibraryPage = async () => (
	<Suspense fallback={<LibraryPageSkeleton />}>
		<UnsuspendedLibraryPage />
	</Suspense>
);
