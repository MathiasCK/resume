"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

type RewriteMode = "bullet" | "summary" | "paragraph";

const readError = async (response: Response) => {
	const body = await response.text();

	try {
		return (JSON.parse(body).error as string) ?? body;
	} catch {
		return body || "Something went wrong";
	}
};

export const useRewrite = () =>
	useMutation({
		mutationFn: async (input: { text: string; mode: RewriteMode }) => {
			const response = await fetch("/api/ai/rewrite", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input),
			});

			if (!response.ok) throw new Error(await readError(response));

			const { text } = (await response.json()) as { text: string };

			return text;
		},
		onError: (error: Error) => toast.error(error.message),
	});

/**
 * Streams the generated letter so the dialog fills in as it is written rather
 * than sitting on a spinner for ten seconds.
 */
export const useCoverLetterDraft = () => {
	const [draft, setDraft] = useState("");

	const mutation = useMutation({
		mutationFn: async (input: {
			jobAd: string;
			resumeId?: string;
			company?: string;
		}) => {
			setDraft("");

			const response = await fetch("/api/ai/cover-letter", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input),
			});

			if (!response.ok || !response.body) {
				throw new Error(await readError(response));
			}

			const reader = response.body
				.pipeThrough(new TextDecoderStream())
				.getReader();
			let text = "";

			while (true) {
				const { done, value } = await reader.read();

				if (done) break;

				text += value;
				setDraft(text);
			}

			return text;
		},
		onError: (error: Error) => toast.error(error.message),
	});

	return { ...mutation, draft, setDraft };
};

/** "a\n\nb" → ["a", "b"] — the shape the cover letter template wants. */
export const toParagraphs = (text: string) =>
	text
		.split(/\n{2,}/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
