import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { TranslationsEditor } from "~/components/cms/translations-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Translations";
const DESCRIPTION =
	"Every word on the portfolio that isn't career data, in both languages. Career data lives in the Library.";

export const TranslationsPageSkeleton = () => (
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

const UnsuspendedTranslationsPage = async () => {
	const entries = await rpc.messages.entries();

	return (
		<PageShell title={TITLE} description={DESCRIPTION}>
			<TranslationsEditor entries={entries} />
		</PageShell>
	);
};

export const TranslationsPage: typeof UnsuspendedTranslationsPage =
	async () => (
		<Suspense fallback={<TranslationsPageSkeleton />}>
			<UnsuspendedTranslationsPage />
		</Suspense>
	);
