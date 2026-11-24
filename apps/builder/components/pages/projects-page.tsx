import { Skeleton } from "@resume/ui/skeleton";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { ProjectsEditor } from "~/components/cms/projects-editor";
import { PageShell } from "~/components/page-shell";

const TITLE = "Projects";
const DESCRIPTION =
	"Case studies for the portfolio. Drag to order them; only the live ones are published.";

export const ProjectsPageSkeleton = () => (
	<PageShell title={TITLE} description={DESCRIPTION}>
		<div className="grid gap-5">
			{[0, 1].map((key) => (
				<Skeleton key={key} className="h-96" />
			))}
		</div>
	</PageShell>
);

const UnsuspendedProjectsPage = async () => {
	const projects = await rpc.projects.list();

	return (
		<PageShell title={TITLE} description={DESCRIPTION}>
			<ProjectsEditor projects={projects} />
		</PageShell>
	);
};

export const ProjectsPage: typeof UnsuspendedProjectsPage = async () => (
	<Suspense fallback={<ProjectsPageSkeleton />}>
		<UnsuspendedProjectsPage />
	</Suspense>
);
