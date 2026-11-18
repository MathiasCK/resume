import { tryCatch } from "@resume/utils";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { rpc } from "#rpc";
import { Editor } from "~/components/editor/editor";
import { Skeleton } from "~/components/ui/skeleton";

export const EditorPageSkeleton = () => (
	<div className="flex h-dvh flex-col">
		<header className="flex items-center gap-3 border-b px-4 py-2">
			<Skeleton className="size-8" />
			<Skeleton className="h-8 w-56" />
		</header>
		<div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
			<div className="grid min-h-0 gap-4 overflow-hidden p-4">
				{[0, 1, 2].map((key) => (
					<Skeleton key={key} className="h-48" />
				))}
			</div>
			<div className="hidden min-h-0 border-l lg:block">
				<Skeleton className="size-full rounded-none" />
			</div>
		</div>
	</div>
);

const UnsuspendedEditorPage = async ({ params }: PageProps<"/editor/[id]">) => {
	const { id } = await params;

	const [[document], documents] = await Promise.all([
		tryCatch(rpc.documents.get({ id })),
		rpc.documents.list(),
	]);

	if (!document) notFound();

	return (
		<Editor
			document={document}
			resumes={documents.filter((item) => item.kind === "resume")}
		/>
	);
};

export const EditorPage: typeof UnsuspendedEditorPage = async (props) => (
	<Suspense fallback={<EditorPageSkeleton />}>
		<UnsuspendedEditorPage {...props} />
	</Suspense>
);
