"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { rpc } from "#rpc";
import type { Photo } from "~/data/routes/photos.router";
import { PHOTOS_QUERY_KEY } from "~/lib/constants";

const readError = async (response: Response) => {
	const body = await response.text();

	try {
		return (JSON.parse(body).error as string) ?? body;
	} catch {
		return body || "Upload failed";
	}
};

/** The library is edited client-side, so unlike documents it keeps a query. */
export const usePhotos = () =>
	useQuery({
		queryKey: [PHOTOS_QUERY_KEY],
		queryFn: () => rpc.photos.list(),
	});

export const useUploadPhoto = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (file: File) => {
			const form = new FormData();

			form.append("file", file);

			const response = await fetch("/api/photo", {
				method: "POST",
				body: form,
			});

			if (!response.ok) throw new Error(await readError(response));

			return (await response.json()) as Photo;
		},
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [PHOTOS_QUERY_KEY] }),
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useDeletePhoto = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: { id: string }) => rpc.photos.remove(input),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [PHOTOS_QUERY_KEY] }),
		onError: () => toast.error("Could not delete the photo"),
	});
};
