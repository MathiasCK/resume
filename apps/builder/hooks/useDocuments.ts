"use client";

import type { DocumentKind } from "@resume/schemas";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { rpc } from "#rpc";

/**
 * Lists are fetched by the server components that render them, so mutations
 * just ask Next for a fresh render instead of keeping a parallel client cache.
 */
export const useCreateDocument = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { kind: DocumentKind; title?: string }) =>
			rpc.documents.create(input),
		onSuccess: ({ id }) => router.push(`/editor/${id}`),
		onError: () => toast.error("Could not create the document"),
	});
};

export const useDuplicateDocument = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { id: string }) => rpc.documents.duplicate(input),
		onSuccess: () => {
			router.refresh();
			toast.success("Duplicated");
		},
		onError: () => toast.error("Could not duplicate the document"),
	});
};

export const useDeleteDocument = () => {
	const router = useRouter();

	return useMutation({
		mutationFn: (input: { id: string }) => rpc.documents.remove(input),
		onSuccess: () => {
			router.refresh();
			toast.success("Deleted");
		},
		onError: () => toast.error("Could not delete the document"),
	});
};

export const useRenameDocument = (id: string) => {
	const router = useRouter();

	return useMutation({
		mutationFn: (title: string) => rpc.documents.update({ id, title }),
		onSuccess: () => router.refresh(),
		onError: () => toast.error("Could not rename the document"),
	});
};
