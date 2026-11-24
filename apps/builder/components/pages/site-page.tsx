import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { SiteEditor } from "~/components/cms/site-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Site";
const DESCRIPTION =
	"What the portfolio shows and in what order. Saving publishes straight to the live site.";

export const SitePageSkeleton = () => (
	<PageShell title={TITLE} description={DESCRIPTION}>
		<div className="grid gap-5">
			{[0, 1, 2, 3].map((key) => (
				<Skeleton key={key} className="h-48" />
			))}
		</div>
	</PageShell>
);

const UnsuspendedSitePage = async () => {
	const [settings, publishable] = await Promise.all([
		rpc.site.get(),
		rpc.site.publishable(),
	]);

	return (
		<PageShell title={TITLE} description={DESCRIPTION}>
			<SiteEditor settings={settings} publishable={publishable} />
		</PageShell>
	);
};

export const SitePage: typeof UnsuspendedSitePage = async () => (
	<Suspense fallback={<SitePageSkeleton />}>
		<UnsuspendedSitePage />
	</Suspense>
);
