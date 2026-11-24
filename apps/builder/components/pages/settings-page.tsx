import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { SiteEditor } from "~/components/cms/site-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Settings";
const DESCRIPTION =
	"Who the site is about, which CV it hands out, and how it behaves. Saving publishes straight to the live site.";

export const SettingsPageSkeleton = () => (
	<PageShell title={TITLE} description={DESCRIPTION}>
		<div className="grid gap-5">
			{[0, 1, 2, 3].map((key) => (
				<Skeleton key={key} className="h-48" />
			))}
		</div>
	</PageShell>
);

const UnsuspendedSettingsPage = async () => {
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

export const SettingsPage: typeof UnsuspendedSettingsPage = async () => (
	<Suspense fallback={<SettingsPageSkeleton />}>
		<UnsuspendedSettingsPage />
	</Suspense>
);
