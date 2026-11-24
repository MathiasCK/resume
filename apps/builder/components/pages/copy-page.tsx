import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { CopyEditor } from "~/components/cms/copy-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Copy";
const DESCRIPTION =
	"Every word on the portfolio that isn't read off a CV, in both languages.";

export const CopyPageSkeleton = () => (
	<PageShell title={TITLE} description={DESCRIPTION}>
		<div className="grid gap-3">
			<Skeleton className="h-9" />
			<Skeleton className="h-16" />
			{[0, 1, 2, 3, 4, 5].map((key) => (
				<Skeleton key={key} className="h-16" />
			))}
		</div>
	</PageShell>
);

const UnsuspendedCopyPage = async () => {
	const entries = await rpc.messages.entries();

	return (
		<PageShell title={TITLE} description={DESCRIPTION}>
			<CopyEditor entries={entries} />
		</PageShell>
	);
};

export const CopyPage: typeof UnsuspendedCopyPage = async () => (
	<Suspense fallback={<CopyPageSkeleton />}>
		<UnsuspendedCopyPage />
	</Suspense>
);
