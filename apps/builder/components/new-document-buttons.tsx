"use client";

import { Loader2, Mail, Plus } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useCreateDocument } from "~/hooks/useDocuments";

export const NewDocumentButtons = () => {
	const create = useCreateDocument();

	return (
		<>
			<Button
				variant="outline"
				disabled={create.isPending}
				onClick={() => create.mutate({ kind: "cover-letter" })}
			>
				<Mail className="size-4" />
				New cover letter
			</Button>
			<Button
				disabled={create.isPending}
				onClick={() => create.mutate({ kind: "resume" })}
			>
				{create.isPending ? (
					<Loader2 className="size-4 animate-spin" />
				) : (
					<Plus className="size-4" />
				)}
				New CV
			</Button>
		</>
	);
};

export const NewResumeButton = () => {
	const create = useCreateDocument();

	return (
		<Button
			disabled={create.isPending}
			onClick={() => create.mutate({ kind: "resume" })}
		>
			<Plus className="size-4" />
			New CV
		</Button>
	);
};
